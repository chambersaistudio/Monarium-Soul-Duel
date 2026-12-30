// What the canvas shows right now. Exactly one thing draws in a frame, so nothing can paint
// over a Soul Burst movie or a scene while it plays (version 3.13 did, for an afternoon).
export const whatShows = ({ movie, mode, field, duel }) => movie ? "movie" : mode === "field" && field ? "field" : mode === "battle" && duel ? "battle" : "";
