package com.omnilib.features.social.model;

import com.omnilib.features.account.model.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity
@Table(name="friendships", uniqueConstraints=@UniqueConstraint(columnNames={"requester_id", "recipient_id"}))
@Getter @Setter @NoArgsConstructor
public class Friendship {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="requester_id", nullable=false) private User requester;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="recipient_id", nullable=false) private User recipient;
    @Column(nullable=false) private boolean accepted = false;
    @Column(name="created_at", nullable=false, updatable=false) private LocalDateTime createdAt = LocalDateTime.now();
}
