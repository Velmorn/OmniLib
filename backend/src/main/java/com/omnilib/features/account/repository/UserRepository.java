package com.omnilib.features.account.repository;

import com.omnilib.features.account.model.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from #{#entityName} u where u.email = :email")
    Optional<User> findByEmailForUpdate(String email);

    Optional<User> findByUsernameIgnoreCase(String username);
    boolean existsByEmail(String email);
    boolean existsByUsernameIgnoreCase(String username);
    @Query("""
            select u from #{#entityName} u
            where u.id <> :viewerId and locate(lower(:username), lower(u.username)) > 0
              and not exists (
                  select b.id from UserBlock b
                  where (b.blocker.id = :viewerId and b.blocked.id = u.id)
                     or (b.blocker.id = u.id and b.blocked.id = :viewerId)
              )
            order by u.id
            """)
    List<User> searchVisibleUsers(String username, Long viewerId, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from #{#entityName} u where u.id in (:firstId, :secondId) order by u.id")
    List<User> lockPair(Long firstId, Long secondId);

    Long id(Long id);

}
