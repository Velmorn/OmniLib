package com.omnilib.features.recommendation;

import com.omnilib.features.account.model.User;
import com.omnilib.features.account.repository.UserRepository;
import com.omnilib.features.catalog.model.Game;
import com.omnilib.features.catalog.model.Movie;
import com.omnilib.features.catalog.model.TvSeries;
import com.omnilib.features.contentlist.model.ContentList;
import com.omnilib.features.contentlist.repository.ContentListRepository;
import com.omnilib.features.contentlist.service.ContentListService;
import com.omnilib.features.notification.model.NotificationType;
import com.omnilib.features.notification.service.NotificationService;
import com.omnilib.features.recommendation.dto.RecommendationRequest;
import com.omnilib.features.recommendation.model.RecommendationTarget;
import com.omnilib.features.recommendation.service.RecommendationService;
import com.omnilib.features.social.model.Friendship;
import com.omnilib.features.social.repository.FriendshipRepository;
import com.omnilib.features.social.service.SocialService;
import com.omnilib.shared.Visibility;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class RecommendationIntegrationTests {
    @Autowired private UserRepository users;
    @Autowired private FriendshipRepository friendships;
    @Autowired private ContentListRepository lists;
    @Autowired private RecommendationService recommendations;
    @Autowired private SocialService social;
    @Autowired private NotificationService notifications;
    @Autowired private ContentListService contentLists;
    @Autowired private EntityManager entityManager;

    private User sender;
    private User recipient;
    private User stranger;
    private ContentList list;

    @BeforeEach
    void setUp() {
        sender = createUser();
        recipient = createUser();
        stranger = createUser();

        Friendship friendship = new Friendship();
        friendship.setRequester(recipient);
        friendship.setRecipient(sender);
        friendship.setAccepted(true);
        friendships.save(friendship);

        list = new ContentList();
        list.setUser(sender);
        list.setName("Weekend picks");
        list.setVisibility(Visibility.FRIENDS);
        lists.save(list);
    }

    @Test
    void recommendationAppearsOnlyInRecipientsInboxAndCanBeMarkedRead() {
        var sent = recommendations.send(requestFor(recipient), sender);
        var received = notifications.getInbox(recipient, 0, 20).notifications().getFirst();
        assertEquals(sent.id(), received.id());
        assertEquals(NotificationType.USER, received.type());
        assertEquals(sender.getId(), received.sender().id());
        assertEquals(list.getId(), received.targetId());
        assertEquals("Worth a look", received.message());
        assertNull(received.readAt());
        assertTrue(notifications.getInbox(stranger, 0, 20).notifications().isEmpty());
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(ResponseStatusException.class,
                () -> notifications.markRead(sent.id(), stranger)).getStatusCode());

        notifications.markRead(sent.id(), recipient);
        entityManager.clear();
        var readAt = notifications.getInbox(recipient, 0, 20).notifications().getFirst().readAt();
        assertNotNull(readAt);
        notifications.markRead(sent.id(), recipient);
        entityManager.clear();
        assertEquals(readAt, notifications.getInbox(recipient, 0, 20).notifications().getFirst().readAt());

        notifications.sendSystem(recipient, "System message");
        var page = notifications.getInbox(recipient, 0, 1);
        assertTrue(page.hasNext());
        assertEquals(NotificationType.SYSTEM, page.notifications().getFirst().type());
        assertNull(page.notifications().getFirst().sender());
    }

    @Test
    void friendsExcludePendingRequestsInBothDirections() {
        social.request(stranger.getId(), sender);

        assertEquals(Set.of(recipient.getId()), social.friends(sender).stream()
                .map(friend -> friend.id()).collect(Collectors.toSet()));
        assertEquals(Set.of(sender.getId()), social.friends(recipient).stream()
                .map(friend -> friend.id()).collect(Collectors.toSet()));
        assertTrue(social.friends(stranger).isEmpty());
    }

    @Test
    void blockingRemovesFriendsAndPendingRequestsAndHidesPublicContent() {
        list.setVisibility(Visibility.PUBLIC);
        assertTrue(social.canView(sender, recipient, Visibility.PUBLIC));
        assertFalse(social.search(sender.getUsername(), recipient).isEmpty());

        social.request(stranger.getId(), sender);
        Long pendingId = social.incoming(stranger).getFirst().requestId();
        social.block(stranger.getId(), sender);
        social.block(sender.getId(), recipient);
        social.block(sender.getId(), recipient);

        assertEquals(Set.of(sender.getId()), social.blocked(recipient).stream()
                .map(user -> user.id()).collect(Collectors.toSet()));
        assertTrue(social.friends(sender).isEmpty());
        assertTrue(social.friends(recipient).isEmpty());
        assertTrue(social.incoming(stranger).isEmpty());
        assertTrue(social.search(sender.getUsername(), recipient).isEmpty());
        assertTrue(social.search(recipient.getUsername(), sender).isEmpty());
        assertFalse(social.canView(sender, recipient, Visibility.PUBLIC));
        assertTrue(social.canView(sender, sender, Visibility.PRIVATE));
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(ResponseStatusException.class,
                () -> social.respond(pendingId, true, stranger)).getStatusCode());
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(ResponseStatusException.class,
                () -> social.request(recipient.getId(), sender)).getStatusCode());
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(ResponseStatusException.class,
                () -> recommendations.send(requestFor(recipient), sender)).getStatusCode());
    }

    @Test
    void unblockingOnlyRemovesTheCurrentUsersBlock() {
        social.block(stranger.getId(), sender);
        social.block(sender.getId(), stranger);
        social.unblock(stranger.getId(), sender);
        social.unblock(stranger.getId(), sender);

        assertTrue(social.blocked(sender).isEmpty());
        assertFalse(social.canView(sender, stranger, Visibility.PUBLIC));

        social.unblock(sender.getId(), stranger);
        assertTrue(social.canView(sender, stranger, Visibility.PUBLIC));
        social.request(stranger.getId(), sender);
        assertEquals(1, social.incoming(stranger).size());
    }

    @Test
    void canRecommendCatalogContentWithExternalIds() {
        long externalId = 900001L;
        Movie movie = new Movie();
        movie.setTmdbId(externalId);
        movie.setTitle("Movie");
        entityManager.persist(movie);
        TvSeries series = new TvSeries();
        series.setTmdbId(externalId);
        series.setName("Series");
        entityManager.persist(series);
        Game game = new Game();
        game.setIgdbId(externalId);
        game.setName("Game");
        entityManager.persist(game);

        var types = Set.of(RecommendationTarget.MOVIE, RecommendationTarget.TV_SERIES, RecommendationTarget.GAME);
        for (var type : types) {
            recommendations.send(new RecommendationRequest(recipient.getId(), type, externalId, null), sender);
        }

        var inbox = notifications.getInbox(recipient, 0, 20).notifications();
        assertEquals(types, inbox.stream().map(notification -> notification.targetType()).collect(Collectors.toSet()));
        assertTrue(inbox.stream().allMatch(notification -> notification.targetId().equals(externalId)));
    }

    @Test
    void listSharingRespectsOwnershipAndVisibility() {
        assertEquals(list.getId(), contentLists.get(list.getId(), recipient).id());
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(ResponseStatusException.class,
                () -> recommendations.send(requestFor(stranger), sender)).getStatusCode());
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(ResponseStatusException.class,
                () -> recommendations.send(requestFor(sender), recipient)).getStatusCode());

        list.setVisibility(Visibility.PRIVATE);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(ResponseStatusException.class,
                () -> recommendations.send(requestFor(recipient), sender)).getStatusCode());
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(ResponseStatusException.class,
                () -> contentLists.get(list.getId(), recipient)).getStatusCode());
        assertTrue(notifications.getInbox(recipient, 0, 20).notifications().isEmpty());
    }

    private RecommendationRequest requestFor(User user) {
        return new RecommendationRequest(user.getId(), RecommendationTarget.LIST, list.getId(), " Worth a look ");
    }

    private User createUser() {
        String username = "test-" + UUID.randomUUID().toString().substring(0, 20);
        return users.save(new User(username + "@example.test", "test", username));
    }
}
