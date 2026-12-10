# Tasks: Remove AI-Generated Design from Quickupp Softech Website

## Bugfix Workflow Tasks

### Task 1: Write bug condition exploration property test
**Status:** not_started
**Dependencies:** none

**Description:** Create tests to verify the AI-generated design patterns exist before the fix. These tests should FAIL on the current code (failure confirms bug exists).

**Acceptance:**
- Tests detect purple/indigo gradients
- Tests detect uniform border-radius patterns
- Tests detect monospace numbered labels
- Tests detect pulsing animations
- Tests detect emoji icons

### Task 2: Update CSS custom properties
**Status:** not_started
**Dependencies:** Task 1

**Description:** Update the CSS custom properties in :root to establish proper brand color discipline and remove AI-generated patterns.

**Changes:**
- Update gradient definitions to use only brand colors (navy, teal, cobalt)
- Add border-radius scale with varied values (8px, 12px, 18px, 24px)
- Update shadow system for professional elevation
- Ensure no purple/indigo/pink colors in palette

**Acceptance:**
- CSS variables updated in :root
- All brand colors properly defined
- Border-radius scale established
- Shadow system professional and varied

### Task 3: Fix component styles in styles.css
**Status:** not_started
**Dependencies:** Task 2

**Description:** Update all component styles to remove AI-generated patterns and apply professional styling.

**Changes:**
- Buttons: Update gradient to teal/cobalt only
- Cards: Apply varied border-radius values
- Sections: Update background patterns
- Headers: Professional styling
- Forms: Proper input styling
- Animations: Remove pulse-dot, update hover states

**Acceptance:**
- All component styles updated
- No purple/indigo gradients
- Professional hover states
- Professional shadows and borders

### Task 4: Run bug condition exploration tests
**Status:** not_started
**Dependencies:** Task 3

**Description:** Execute the bug condition exploration tests to verify the AI-generated patterns have been removed.

**Acceptance:**
- All tests PASS (patterns removed)
- No purple/indigo gradients detected
- Border-radius varied appropriately
- No pulsing animations
- Emoji icons replaced

