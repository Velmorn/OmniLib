package com.omnilib.features.contentlist.controller;

import com.omnilib.features.account.model.User;
import com.omnilib.features.contentlist.dto.ContentListItemRequest;
import com.omnilib.features.contentlist.dto.ContentListRequest;
import com.omnilib.features.contentlist.dto.ContentListResponse;
import com.omnilib.features.contentlist.service.ContentListService;
import com.omnilib.shared.ContentType;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lists")
@RequiredArgsConstructor
public class ContentListController {
    private final ContentListService contentListService;

    @PostMapping
    public ContentListResponse create(@Valid @RequestBody ContentListRequest request,
            @RequestAttribute("user") User user) {
        return contentListService.create(request, user);
    }

    @GetMapping
    public List<ContentListResponse> getAll(@RequestAttribute("user") User user) {
        return contentListService.getAll(user);
    }

    @GetMapping("/{listId}")
    public ContentListResponse get(@PathVariable Long listId, @RequestAttribute("user") User user) {
        return contentListService.get(listId, user);
    }

    @PutMapping("/{listId}")
    public ContentListResponse update(@PathVariable Long listId, @Valid @RequestBody ContentListRequest request,
            @RequestAttribute("user") User user) {
        return contentListService.update(listId, request, user);
    }

    @DeleteMapping("/{listId}")
    public ResponseEntity<Void> delete(@PathVariable Long listId, @RequestAttribute("user") User user) {
        contentListService.delete(listId, user);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{listId}/items")
    public ContentListResponse addItem(@PathVariable Long listId, @Valid @RequestBody ContentListItemRequest request,
            @RequestAttribute("user") User user) {
        return contentListService.addItem(listId, request, user);
    }

    @DeleteMapping("/{listId}/items/{contentType}/{contentId}")
    public ResponseEntity<Void> removeItem(@PathVariable Long listId, @PathVariable ContentType contentType,
            @PathVariable Long contentId, @RequestAttribute("user") User user) {
        contentListService.removeItem(listId, contentType, contentId, user);
        return ResponseEntity.noContent().build();
    }
}
