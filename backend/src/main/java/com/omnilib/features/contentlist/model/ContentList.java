package com.omnilib.features.contentlist.model;

import com.omnilib.features.account.model.User;
import com.omnilib.shared.ContentType;
import com.omnilib.shared.Visibility;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "content_lists")
@Getter
@Setter
@NoArgsConstructor
public class ContentList {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(length = 500)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "varchar(16) not null default 'PRIVATE'")
    private Visibility visibility = Visibility.PRIVATE;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "content_list_allowed_types", joinColumns = @JoinColumn(name = "list_id"))
    @Column(name = "content_type", nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private Set<ContentType> allowedContentTypes = new HashSet<>();

    @OneToMany(mappedBy = "contentList", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ContentListItem> items = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    private void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    private void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public void addItem(ContentListItem item) {
        items.add(item);
        item.setContentList(this);
    }

    public void removeItem(ContentListItem item) {
        items.remove(item);
        item.setContentList(null);
    }
}
