import type { CardTemplate } from '../types';

export const CARD_TEMPLATES: CardTemplate[] = [
  {
    id: 'bug-report',
    name: 'Bug Report',
    icon: '🐛',
    title: 'Bug: ',
    details: `**Steps to Reproduce:**
1. 
2. 
3. 

**Expected Behavior:**


**Actual Behavior:**


**Environment:**
- Browser: 
- Version: `,
  },
  {
    id: 'feature-request',
    name: 'Feature Request',
    icon: '✨',
    title: 'Feature: ',
    details: `**User Story:**
As a [user], I want to [goal] so that [reason].

**Acceptance Criteria:**
- [ ] 
- [ ] 
- [ ] 

**Notes:**
`,
  },
  {
    id: 'meeting-note',
    name: 'Meeting Note',
    icon: '📝',
    title: 'Meeting: ',
    details: `**Date:** ${new Date().toLocaleDateString()}
**Attendees:** 

**Agenda:**
1. 
2. 

**Action Items:**
- [ ] 
- [ ] 

**Notes:**
`,
  },
  {
    id: 'daily-task',
    name: 'Daily Task',
    icon: '✅',
    title: '',
    details: '',
  },
  {
    id: 'goal',
    name: 'Goal',
    icon: '🎯',
    title: 'Goal: ',
    details: `**Objective:**


**Milestones:**
1. 
2. 
3. 

**Success Criteria:**
`,
  },
];
