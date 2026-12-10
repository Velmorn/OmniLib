import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import AuthenticationContextProvider from "@/features/account/context/AuthenticationContextProvider.jsx";
import LandingPage from "@/features/landing/pages/LandingPage.jsx";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";

const ChooseUsername = lazy(() => import("@/features/account/pages/ChooseUsername.jsx"));
const GoogleAuthCallback = lazy(() => import("@/features/account/pages/GoogleAuthCallback.jsx"));
const Login = lazy(() => import("@/features/account/pages/Login.jsx"));
const ResetPassword = lazy(() => import("@/features/account/pages/ResetPassword.jsx"));
const SignUp = lazy(() => import("@/features/account/pages/Signup.jsx"));
const VerifyEmail = lazy(() => import("@/features/account/pages/VerifyEmail.jsx"));

const GameDetails = lazy(() => import("@/features/catalog/pages/GameDetails.jsx"));
const MovieDetails = lazy(() => import("@/features/catalog/pages/MovieDetails.jsx"));
const TvSeriesDetails = lazy(() => import("@/features/catalog/pages/TvSeriesDetails.jsx"));

const UserListDetails = lazy(() => import("@/features/content-lists/pages/UserListDetails.jsx"));
const UserLists = lazy(() => import("@/features/content-lists/pages/UserLists.jsx"));

const AddToLibrary = lazy(() => import("@/features/library/pages/AddToLibrary.jsx"));
const LibraryPage = lazy(() => import("@/features/library/pages/LibraryPage.jsx"));

const Notifications = lazy(() => import("@/features/notifications/pages/Notifications.jsx"));
const CurrentProfileRedirect = lazy(() => import("@/features/profile/pages/CurrentProfileRedirect.jsx"));
const UserProfile = lazy(() => import("@/features/profile/pages/UserProfile.jsx"));
const UserReviews = lazy(() => import("@/features/reviews/pages/UserReviews.jsx"));

const AppearanceSettings = lazy(() => import("@/features/settings/pages/AppearanceSettings.jsx"));
const LanguageSettings = lazy(() => import("@/features/settings/pages/LanguageSettings.jsx"));
const ProfileSettings = lazy(() => import("@/features/settings/pages/ProfileSettings.jsx"));
const SecuritySettings = lazy(() => import("@/features/settings/pages/SecuritySettings.jsx"));
const Settings = lazy(() => import("@/features/settings/pages/Settings.jsx"));
const SocialSettings = lazy(() => import("@/features/settings/pages/SocialSettings.jsx"));

const FriendSearch = lazy(() => import("@/features/social/pages/FriendSearch.jsx"));
const Friends = lazy(() => import("@/features/social/pages/Friends.jsx"));
const Statistics = lazy(() => import("@/features/statistics/pages/Statistics.jsx"));

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Suspense fallback={<LogoLoader variant="fullscreen" />}>
                <Routes>
                    <Route
                        path="/"
                        element={<AuthenticationContextProvider />}
                    >
                        <Route index element={<LandingPage />} />
                        <Route path="library/movies" element={<LibraryPage key="movies" type="movies" />} />
                        <Route path="library/tv-series" element={<LibraryPage key="tv-series" type="tv-series" />} />
                        <Route path="library/games" element={<LibraryPage key="games" type="games" />} />
                        <Route path="library/lists" element={<UserLists />} />
                        <Route path="library/reviews" element={<UserReviews />} />
                        <Route path="library/lists/:listId" element={<UserListDetails />} />
                        <Route path="profile" element={<CurrentProfileRedirect />} />
                        <Route path="user/:username" element={<UserProfile />} />
                        <Route path="friends" element={<Friends />} />
                        <Route path="friends/search" element={<FriendSearch />} />
                        <Route path="friends/recommendations" element={<Notifications key="recommendations" recommendationsOnly />} />
                        <Route path="notifications" element={<Notifications key="notifications" />} />
                        <Route path="shared/lists/:listId" element={<UserListDetails readOnly />} />
                        <Route path="statistics" element={<Navigate to="/statistics/movies" replace />} />
                        <Route path="statistics/movies" element={<Statistics key="movies" type="movies" />} />
                        <Route path="statistics/tv-series" element={<Statistics key="tv-series" type="tv-series" />} />
                        <Route path="statistics/games" element={<Statistics key="games" type="games" />} />
                        <Route path="library/add/:mediaType" element={<AddToLibrary />} />
                        <Route path="settings" element={<Settings />}>
                            <Route index element={<Navigate to="appearance" replace />} />
                            <Route path="appearance" element={<AppearanceSettings />} />
                            <Route path="language" element={<LanguageSettings />} />
                            <Route path="social" element={<SocialSettings />} />
                            <Route path="profile" element={<ProfileSettings />} />
                            <Route path="security" element={<SecuritySettings />} />
                        </Route>
                        <Route path="authentication/choose-username" element={<ChooseUsername />} />
                        <Route path="movies/:tmdbId" element={<MovieDetails />} />
                        <Route path="tv-series/:tmdbId" element={<TvSeriesDetails />} />
                        <Route path="tv-series" element={<Navigate to="/library/tv-series" replace />} />
                        <Route path="games/:igdbId" element={<GameDetails />} />
                        <Route path="games" element={<Navigate to="/library/games" replace />} />
                        <Route path="add/:mediaType" element={<Navigate to="/library/movies" replace />} />
                        <Route path="authentication/verify-email" element={<VerifyEmail />} />
                        <Route path="authentication/reset-password" element={<ResetPassword />} />
                        <Route path="authentication/google" element={<GoogleAuthCallback />} />

                        <Route
                            path="authentication/login"
                            element={<Login />}
                        />

                        <Route
                            path="authentication/sign-up"
                            element={<SignUp />}
                        />

                        <Route
                            path="*"
                            element={<Navigate to="/library/movies" replace />}
                        />
                    </Route>
                </Routes>
            </Suspense>
        </BrowserRouter>
    );
}
