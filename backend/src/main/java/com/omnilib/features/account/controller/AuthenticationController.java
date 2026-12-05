package com.omnilib.features.account.controller;

import com.omnilib.features.account.dto.*;
import com.omnilib.features.account.model.User;
import com.omnilib.features.account.service.AuthenticationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/authentication")
@RequiredArgsConstructor
public class AuthenticationController {
    private final AuthenticationService authenticationService;

    @PostMapping("/login")
    public AuthenticationResponseBody login(@Valid @RequestBody AuthenticationRequestBody request) {
        return authenticationService.login(request);
    }

    @PostMapping("/register")
    public AuthenticationResponseBody register(@Valid @RequestBody RegistrationRequestBody request) {
        return authenticationService.register(request);
    }

    @PostMapping("/oauth/google/login")
    public AuthenticationResponseBody googleLogin(@Valid @RequestBody AuthenticationOauthRequestBody oauth2RequestBody) {
        return authenticationService.googleLoginOrSignup(oauth2RequestBody.code());
    }

    @GetMapping("/user")
    public User getUser(@RequestAttribute("user") User user) {
        return authenticationService.getUser(user.getEmail());
    }

    @PutMapping("/profile")
    public User updateProfile(@Valid @RequestBody ProfileUpdateRequest request,
            @RequestAttribute("user") User user) {
        return authenticationService.updateProfile(user, request);
    }

    @PutMapping(value = "/user/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public User uploadAvatar(@RequestPart("file") MultipartFile file,
            @RequestAttribute("user") User user) {
        return authenticationService.uploadAvatar(user, file);
    }

    @DeleteMapping("/user/avatar")
    public User deleteAvatar(@RequestAttribute("user") User user) {
        return authenticationService.deleteAvatar(user);
    }

    @PostMapping("/validate-email-verification-token")
    public String verifyEmail(@Valid @RequestBody EmailVerificationRequest request) {
        authenticationService.validateEmailVerificationToken(request.email(), request.token());
        return "Email verified successfully";
    }

    @PostMapping("/send-email-verification-token")
    public String sendEmailVerificationToken(@Valid @RequestBody EmailRequest request) {
        authenticationService.sendEmailVerificationToken(request.email());
        return "If the account exists and needs verification, a code will be sent";
    }

    @PostMapping("/send-password-reset-token")
    public String sendPasswordResetToken(@Valid @RequestBody EmailRequest request) {
        authenticationService.sendPasswordResetToken(request.email());
        return "If an account exists, password reset instructions will be sent";
    }

    @PostMapping("/reset-password")
    public String resetPassword(@Valid @RequestBody PasswordResetRequest request) {
        authenticationService.resetPassword(request.email(), request.newPassword(), request.token());
        return "Password reset successfully";
    }
}
