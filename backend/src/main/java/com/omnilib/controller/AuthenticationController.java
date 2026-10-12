package com.omnilib.controller;

import com.omnilib.model.dto.AuthenticationRequestBody;
import com.omnilib.model.dto.AuthenticationResponseBody;
import com.omnilib.model.entity.User;
import com.omnilib.service.AuthenticationService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/authentication")
@AllArgsConstructor
public class AuthenticationController {
    private final AuthenticationService authenticationService;

    @PostMapping("/login")
    public AuthenticationResponseBody login(@Valid @RequestBody AuthenticationRequestBody loginRequestBody) {
        return authenticationService.login(loginRequestBody);
    }

    @PostMapping("/register")
    public AuthenticationResponseBody register(@Valid @RequestBody AuthenticationRequestBody registerRequestBody) {
        return authenticationService.register(registerRequestBody);
    }

    @GetMapping("/user")
    public User getUser(@RequestAttribute("user") User user) {
        return authenticationService.getUser(user.getEmail());
    }
}
