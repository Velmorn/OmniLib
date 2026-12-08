import { addGameToLibrary, getUserGames, removeGameFromLibrary, updateLibraryGame } from "@/features/library/api/gameLibraryApi.js";
import { getSocialUserGames } from "@/features/social/api/socialApi.js";
import GAME_STATUS_LABELS from "@/features/library/model/gameStatusLabels.js";
import formatMediaDuration from "@/shared/format/formatMediaDuration.js";
import { getGameDetails } from "../api/catalogApi.js";
import MediaDetailsPage from "./MediaDetailsPage.jsx";

function GamePersonalDetails({ item }) {
    return item.playtimeMinutes != null && <>
        <dt>Playtime</dt>
        <dd>{formatMediaDuration(item.playtimeMinutes)}</dd>
    </>;
}

const gameMedia = {
    type: "game",
    label: "game",
    libraryLabel: "games",
    backPath: "/library/games",
    idField: "igdbId",
    titleField: "name",
    imageLabel: "cover",
    ratingSource: "IGDB",
    targetType: "GAME",
    statuses: GAME_STATUS_LABELS,
    defaultStatus: "WANT_TO_PLAY",
    getLibrary: getUserGames,
    getCatalogDetails: getGameDetails,
    getFriendLibrary: getSocialUserGames,
    addToLibrary: addGameToLibrary,
    updateLibrary: updateLibraryGame,
    removeFromLibrary: removeGameFromLibrary,
    describe: (game) => ({
        imageUrl: game.coverUrl?.startsWith("//") ? `https:${game.coverUrl}` : game.coverUrl,
        releaseDate: game.firstReleaseDate,
        facts: [game.platforms?.join(", ")],
        rating: game.igdbRating != null ? (Math.floor(Number(game.igdbRating)) / 10).toFixed(1) : null,
        credits: game.developers,
        creditLabel: "Developed by",
        overview: game.summary,
    }),
    PersonalDetails: GamePersonalDetails,
};

function GameDetails() {
    return <MediaDetailsPage media={gameMedia} />;
}

export default GameDetails;
