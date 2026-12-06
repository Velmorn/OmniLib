package com.omnilib.features.social.repository;

import com.omnilib.features.account.model.User;
import com.omnilib.features.social.model.Friendship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
public interface FriendshipRepository extends JpaRepository<Friendship,Long> {
    @Query("select f.requester.id from Friendship f where f.id = :id and f.recipient.id = :recipientId")
    Optional<Long> findRequesterId(Long id, Long recipientId);
    Optional<Friendship> findByRequesterIdAndRecipientId(Long requester, Long recipient);
    List<Friendship> findAllByRecipientAndAcceptedFalse(User recipient);
    @Query("""
            select friendship from Friendship friendship
            join fetch friendship.requester
            join fetch friendship.recipient
            where friendship.accepted = true
              and (friendship.requester = :user or friendship.recipient = :user)
            """)
    List<Friendship> findAcceptedByUser(@Param("user") User user);
    boolean existsByAcceptedTrueAndRequesterIdAndRecipientIdOrAcceptedTrueAndRequesterIdAndRecipientId(Long a, Long b, Long c, Long d);
}
