package com.omnilib.features.contentlist.service;

import com.omnilib.features.account.model.User;
import com.omnilib.features.contentlist.dto.ContentListItemRequest;
import com.omnilib.features.contentlist.dto.ContentListItemResponse;
import com.omnilib.features.contentlist.dto.ContentListRequest;
import com.omnilib.features.contentlist.dto.ContentListResponse;
import com.omnilib.features.contentlist.model.ContentList;
import com.omnilib.features.contentlist.model.ContentListItem;
import com.omnilib.features.contentlist.repository.ContentListRepository;
import com.omnilib.features.library.service.GameLibraryService;
import com.omnilib.features.library.service.MovieLibraryService;
import com.omnilib.features.library.service.TvSeriesLibraryService;
import com.omnilib.features.social.service.SocialService;
import com.omnilib.shared.ContentType;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ContentListService {
    private final ContentListRepository contentListRepository;
    private final MovieLibraryService movieLibraryService;
    private final TvSeriesLibraryService tvSeriesLibraryService;
    private final GameLibraryService gameLibraryService;
    private final SocialService socialService;

    @Transactional
    public ContentListResponse create(ContentListRequest request, User user) {
        ContentList contentList = new ContentList();
        contentList.setUser(user);
        applyRequest(contentList, request);
        return toResponse(contentListRepository.save(contentList));
    }

    @Transactional(readOnly = true)
    public List<ContentListResponse> getAll(User user) {
        return contentListRepository.findAllByUserOrderByCreatedAtDesc(user).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ContentListResponse> getVisible(User owner, User viewer) {
        return contentListRepository.findAllByUserOrderByCreatedAtDesc(owner).stream()
                .filter(list -> socialService.canView(owner, viewer, list.getVisibility()))
                .map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ContentListResponse get(Long listId, User user) {
        return contentListRepository.findById(listId)
                .filter(list -> socialService.canView(list.getUser(), user, list.getVisibility()))
                .map(this::toResponse)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "List not found"));
    }

    @Transactional(readOnly = true)
    public void checkShareable(Long listId, User owner, User recipient) {
        ContentList list = findOwnedList(listId, owner);
        if (!socialService.canView(owner, recipient, list.getVisibility())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "The recipient cannot view this list");
        }
    }

    @Transactional
    public ContentListResponse update(Long listId, ContentListRequest request, User user) {
        ContentList contentList = findOwnedList(listId, user);
        boolean containsDisallowedItems = contentList.getItems().stream()
                .anyMatch(item -> !request.allowedContentTypes().contains(item.getContentType()));
        if (containsDisallowedItems) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Remove items of disallowed types before changing the list content types");
        }
        applyRequest(contentList, request);
        return toResponse(contentListRepository.save(contentList));
    }

    @Transactional
    public ContentListResponse addItem(Long listId, ContentListItemRequest request, User user) {
        ContentList contentList = findOwnedList(listId, user);
        if (!contentList.getAllowedContentTypes().contains(request.contentType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This list does not allow the requested content type");
        }
        ensureContentExists(request.contentType(), request.contentId());
        if (contentList.getItems().stream().anyMatch(item -> item.getContentType() == request.contentType()
                && item.getContentId().equals(request.contentId()))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Content is already in this list");
        }

        ContentListItem item = new ContentListItem();
        item.setContentType(request.contentType());
        item.setContentId(request.contentId());
        contentList.addItem(item);
        return toResponse(contentListRepository.save(contentList));
    }

    @Transactional
    public void removeItem(Long listId, ContentType contentType, Long contentId, User user) {
        ContentList contentList = findOwnedList(listId, user);
        ContentListItem item = contentList.getItems().stream()
                .filter(candidate -> candidate.getContentType() == contentType
                        && candidate.getContentId().equals(contentId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Content was not found in this list"));
        contentList.removeItem(item);
    }

    @Transactional
    public void delete(Long listId, User user) {
        contentListRepository.delete(findOwnedList(listId, user));
    }

    private void applyRequest(ContentList contentList, ContentListRequest request) {
        contentList.setName(request.name().trim());
        contentList.setDescription(request.description() == null || request.description().isBlank()
                ? null : request.description().trim());
        contentList.setAllowedContentTypes(request.allowedContentTypes());
        contentList.setVisibility(request.visibility() == null ? com.omnilib.shared.Visibility.PRIVATE : request.visibility());
    }

    private void ensureContentExists(ContentType type, Long id) {
        switch (type) {
            case MOVIE -> movieLibraryService.getOrFetchMovie(id);
            case TV_SERIES -> tvSeriesLibraryService.getOrFetchSeries(id);
            case GAME -> gameLibraryService.getOrFetchGame(id);
        }
    }

    private ContentList findOwnedList(Long listId, User user) {
        return contentListRepository.findByIdAndUser(listId, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "List not found"));
    }

    private ContentListResponse toResponse(ContentList contentList) {
        List<ContentListItemResponse> items = contentList.getItems().stream()
                .map(item -> new ContentListItemResponse(item.getContentType(), item.getContentId(), item.getAddedAt()))
                .toList();
        return new ContentListResponse(contentList.getId(), contentList.getName(), contentList.getDescription(),
                Set.copyOf(contentList.getAllowedContentTypes()), contentList.getVisibility(), contentList.getCreatedAt(),
                contentList.getUpdatedAt(), items);
    }
}
