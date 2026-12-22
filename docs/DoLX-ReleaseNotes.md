# Writing a merge request

Every merge request needs one line written for players. When a release is built, those lines become the release notes, each with a link to its merge request.

Put the release note first, then the technical text under **Details**:

```
**Release note (bug):** Player-facing impact goes here. No technical details should be included. Keep it to one or two lines.

**Details**

Technical details upon which your MR will be reviewed will go here. Make sure to be as detailed and thorough as you need to be in order to communicate the impact your MR has on the players, and on the wider project so reviewers can quickly and effectively review and approve your MR.
```

## The types

| Type          | Description                                                                                                        | Section in the notes   |
| ------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------- |
| `bug`         | Bugs or cases that are fixing an issue in existing code.                                                           | Fixes and Improvements |
| `feature`     | A new feature to the game which does not simply improve upon existing systems or fix issues with existing systems. | Changes and Additions  |
| `improvement` | Improvements or cases which in themselves are not new features, but improve existing ones.                         | Fixes and Improvements |
| `scenes`      | Contains new written scenes. Should be reviewed by a writer before submission.                                     | Changes and Additions  |

Use more than one by separating them with commas: `Release note (feature, scenes):`. If any of them is `feature` or `scenes`, the entry goes under Changes and Additions.

To stay out of the credits, add `anonymous` after the type: `Release note (bug, anonymous):`. The notes then thank "Anonymous". The merge request itself still shows who made it.

## The line itself

- Say what changes for the player, in plain words. Leave out macro, file and variable names.
- Don't give away new scenes.
- Name the writer of a new scene in the line.
- Keep it to one or two lines. The note ends at the first blank line.

## When players won't notice

Start the line with "No player-facing impact", then explain in general terms. No type is needed:

```
**Release note:** No player-facing impact: A brief technical explanation of what is happening in one line.
```

These go in their own section, Behind the Scenes, without the opening words. If a player could notice the change at all, write a normal line instead.

## For maintainers

Before merging, check that the release note is filled in and has the right type, then add the matching label. The text is copied into the release notes when the merge request is merged, so editing it afterwards has no effect.
