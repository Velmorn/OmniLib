package com.omnilib.features.social.service;

import com.omnilib.features.account.model.User;
import com.omnilib.features.account.repository.UserRepository;
import com.omnilib.features.notification.service.NotificationService;
import com.omnilib.features.social.dto.FriendRequestResponse;
import com.omnilib.features.social.dto.FriendUserResponse;
import com.omnilib.features.social.model.Friendship;
import com.omnilib.features.social.model.UserBlock;
import com.omnilib.features.social.repository.FriendshipRepository;
import com.omnilib.features.social.repository.UserBlockRepository;
import com.omnilib.shared.Visibility;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service @RequiredArgsConstructor
public class SocialService {
    private final UserRepository users;
    private final FriendshipRepository friendships;
    private final UserBlockRepository blocks;
    private final NotificationService notifications;

    @Transactional(readOnly=true)
    public List<FriendUserResponse> search(String query, User current) {
        if (query == null || query.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Search query is required");
        return users.searchVisibleUsers(query.trim(), current.getId(), PageRequest.of(0, 30)).stream()
                .map(this::profile).toList();
    }

    @Transactional
    public void request(Long targetId, User current) {
        if (targetId.equals(current.getId())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Cannot add yourself");
        User target = lockTarget(current, targetId);
        if (isBlockedBetween(current, target)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Friend request unavailable");
        }
        var existing = friendships.findByRequesterIdAndRecipientId(current.getId(), targetId)
                .or(() -> friendships.findByRequesterIdAndRecipientId(targetId, current.getId()));
        if (existing.isPresent()) throw new ResponseStatusException(HttpStatus.CONFLICT,"Friend request or friendship already exists");
        Friendship request = new Friendship();
        request.setRequester(current);
        request.setRecipient(target);
        friendships.save(request);
        notifications.sendFriendRequest(current, target);
    }

    @Transactional
    public void respond(Long id, boolean accept, User current) {
        Long requesterId = friendships.findRequesterId(id, current.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Friend request not found"));
        lockTarget(current, requesterId);
        Friendship f = friendships.findById(id).filter(x -> x.getRecipient().getId().equals(current.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Friend request not found"));
        if (accept) { f.setAccepted(true); } else { friendships.delete(f); }
    }

    @Transactional
    public void removeFriend(Long friendId, User current) {
        users.lockPair(current.getId(), friendId);
        Friendship friendship = friendships.findByRequesterIdAndRecipientId(current.getId(), friendId)
                .or(() -> friendships.findByRequesterIdAndRecipientId(friendId, current.getId()))
                .filter(Friendship::isAccepted)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Friendship not found"));
        friendships.delete(friendship);
    }

    @Transactional
    public void block(Long targetId, User current) {
        Long currentId = current.getId();
        if (targetId.equals(currentId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot block yourself");
        }
        User target = lockTarget(current, targetId);
        if (blocks.findByBlockerIdAndBlockedId(currentId, targetId).isPresent()) {
            return;
        }
        blocks.save(new UserBlock(current, target));
        friendships.findByRequesterIdAndRecipientId(currentId, targetId).ifPresent(friendships::delete);
        friendships.findByRequesterIdAndRecipientId(targetId, currentId).ifPresent(friendships::delete);
    }

    @Transactional
    public void unblock(Long targetId, User current) {
        users.lockPair(current.getId(), targetId);
        blocks.findByBlockerIdAndBlockedId(current.getId(), targetId).ifPresent(blocks::delete);
    }

    @Transactional(readOnly = true)
    public List<FriendUserResponse> blocked(User current) {
        return blocks.findBlockedUsers(current.getId()).stream().map(this::profile).toList();
    }

    @Transactional(readOnly=true)
    public List<FriendUserResponse> friends(User current) {
        return friendships.findAcceptedByUser(current).stream()
                .map(f -> f.getRequester().getId().equals(current.getId()) ? f.getRecipient() : f.getRequester())
                .map(this::profile).toList();
    }

    @Transactional(readOnly=true)
    public List<FriendRequestResponse> incoming(User current) {
        return friendships.findAllByRecipientAndAcceptedFalse(current).stream()
                .map(f -> new FriendRequestResponse(f.getId(), profile(f.getRequester()))).toList();
    }

    @Transactional(readOnly=true)
    public User requireUser(Long id) {
        return users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    @Transactional(readOnly=true)
    public boolean areFriends(User a, User b) {
        return friendships.existsByAcceptedTrueAndRequesterIdAndRecipientIdOrAcceptedTrueAndRequesterIdAndRecipientId(a.getId(),b.getId(),b.getId(),a.getId());
    }
    public boolean canView(User owner, User viewer, Visibility visibility) {
        return owner.getId().equals(viewer.getId()) || (!isBlockedBetween(owner, viewer)
                && (visibility == Visibility.PUBLIC || (visibility == Visibility.FRIENDS && areFriends(owner, viewer))));
    }

    public User lockTarget(User current, Long targetId) {
        // Lock in ID order so changes involving the same users serialize in both directions.
        return users.lockPair(current.getId(), targetId).stream()
                .filter(user -> user.getId().equals(targetId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private boolean isBlockedBetween(User first, User second) {
        return blocks.existsByBlockerIdAndBlockedIdOrBlockerIdAndBlockedId(
                first.getId(), second.getId(), second.getId(), first.getId());
    }

    private FriendUserResponse profile(User u) { return new FriendUserResponse(u.getId(),u.getUsername(),u.getAvatarUrl(),u.getBio()); }
}
