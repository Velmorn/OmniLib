package com.omnilib.features.contentlist.repository;

import com.omnilib.features.account.model.User;
import com.omnilib.features.contentlist.model.ContentList;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContentListRepository extends JpaRepository<ContentList, Long> {
    List<ContentList> findAllByUserOrderByCreatedAtDesc(User user);
    Optional<ContentList> findByIdAndUser(Long id, User user);
}
