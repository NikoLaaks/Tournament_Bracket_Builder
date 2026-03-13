# Tournament Bracket Builder

A web-based tournament management system for organizing and running tournaments with round-robin group stages followed by knockout playoffs.

## Overview

Tournament Bracket Builder is an interactive web application that helps organize and manage tournaments with multiple players. It supports a structured tournament format consisting of:

1. **Setup Phase** - Add players and generate tournament groups
2. **Round Robin** - Run group stage matches and track player statistics
3. **Playoffs** - Execute knockout rounds with quarterfinals, semifinals, finals, and bronze matches

## Features

### Current Features

- **Player Management** - Add, remove, and manage tournament participants
- **Group Division** - Automatically divide players into balanced groups (Group A and Group B)
- **Round-Robin Matches** - Generate and manage all group stage matches
- **Score Tracking** - Record match results with detailed statistics:
  - Points (3 for win, 2+1 for overtime win, 0 for loss)
  - Goals for and against
  - Goal difference
- **Leaderboards** - Real-time ranking tables for each group
- **Overtime Support** - Handle matches that go to overtime with special scoring rules
- **Match Editing** - Edit submitted match results and have stats automatically recalculated
- **Knockout Rounds** - Auto-generate playoff brackets based on group standings
- **Data Persistence** - Save tournament state using browser local storage
- **Responsive Tabs** - Easy navigation between different tournament phases

### Tournament Rules

- Minimum 8 players required (even numbers only)
- Round-robin: Players compete within their groups
- Knockout: Top players from each group advance to playoffs
- Overtime: Score difference must be exactly 1
- No draws allowed (overtime or standard win required)

## File Structure

```
Tournament_Bracket_Builder/
├── index.html      # HTML structure and UI
├── script.js       # Application logic and state management
├── style.css       # Styling
├── README.md       # This file
└── todo.md         # Development notes
```

## How to Use

1. Open `index.html` in a web browser
2. **Setup Tab:**
   - Enter player names (one per line)
   - Click "Add Players"
   - Once you have 8+ players, click "Generate Groups"
3. **Round Robin Tab:**
   - Enter scores for each match
   - Check "Overtime" if needed
   - Click "Submit" to record the result
   - Complete all matches to unlock playoffs
4. **Playoffs Tab:**
   - Enter scores for knockout matches
   - Bracket advances automatically as matches complete
   - Includes quarterfinals, semifinals, finals, and bronze match

## Browser Compatibility

- Requires a modern web browser with JavaScript and localStorage support

## Data Management

All tournament data is saved to browser local storage. Use the "Wipe All Data" button to reset and start a new tournament.

## Future Enhancements

This project is actively developed and may be expanded with additional features and options in the future.

---

**Note:** This is a work in progress. Features and UI may be subject to change.
