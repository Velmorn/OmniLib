package com.omnilib.features.recommendation.service;

import com.omnilib.features.account.model.User;
import com.omnilib.features.contentlist.service.ContentListService;
import com.omnilib.features.library.service.GameLibraryService;
import com.omnilib.features.library.service.MovieLibraryService;
import com.omnilib.features.library.service.TvSeriesLibraryService;
import com.omnilib.features.notification.dto.NotificationResponse;
import com.omnilib.features.notification.model.Notification;
import com.omnilib.features.notification.repository.NotificationRepository;
import com.omnilib.features.recommendation.dto.RecommendationRequest;
import com.omnilib.features.social.service.SocialService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class RecommendationService {
    private final NotificationRepository notifications;
    private final SocialService socialService;
    private final ContentListService contentLists;
    private final MovieLibraryService movies;
    private final TvSeriesLibraryService series;
    private final GameLibraryService games;

    @Transactional
    public NotificationResponse send(RecommendationRequest request, User sender) {
        if (sender.getId().equals(request.recipientId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot recommend content to yourself");
        }
        User recipient = socialService.lockTarget(sender, request.recipientId());
        if (!socialService.areFriends(sender, recipient)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Recommendations can only be sent to friends");
        }

        Long targetId = request.targetId();
        try {
            switch (request.targetType()) {
                case MOVIE -> movies.findOrFetchMovie(targetId);
                case TV_SERIES -> series.findOrFetchSeries(targetId);
                case GAME -> games.findOrFetchGame(targetId);
                case LIST -> contentLists.checkShareable(targetId, sender, recipient);
            }
        } catch (HttpClientErrorException.NotFound exception) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Content not found", exception);
        }

        return NotificationResponse.from(notifications.save(
                Notification.recommendation(sender, recipient, request.targetType(), targetId, request.message())));
    }
}
