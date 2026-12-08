package com.omnilib.features.notification.repository;

import com.omnilib.features.notification.model.Notification;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    @EntityGraph(attributePaths = "sender")
    Slice<Notification> findByRecipientIdOrderByCreatedAtDescIdDesc(Long recipientId, Pageable pageable);

    @Modifying
    @Query("""
            update Notification notification
            set notification.readAt = coalesce(notification.readAt, :readAt)
            where notification.id = :id and notification.recipient.id = :recipientId
            """)
    int markRead(@Param("id") Long id, @Param("recipientId") Long recipientId,
            @Param("readAt") Instant readAt);
}
