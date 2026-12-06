package com.omnilib.features.social.repository;

import com.omnilib.features.account.model.User;
import com.omnilib.features.social.model.UserBlock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface UserBlockRepository extends JpaRepository<UserBlock, Long> {
    Optional<UserBlock> findByBlockerIdAndBlockedId(Long blockerId, Long blockedId);

    boolean existsByBlockerIdAndBlockedIdOrBlockerIdAndBlockedId(
            Long firstBlockerId, Long firstBlockedId, Long secondBlockerId, Long secondBlockedId);

    @Query("select b.blocked from UserBlock b where b.blocker.id = :blockerId order by b.id")
    List<User> findBlockedUsers(Long blockerId);
}
