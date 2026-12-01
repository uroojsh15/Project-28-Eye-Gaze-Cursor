/**
 * Project 28 — Auto-Create Both HCI Google Forms in 1 Click
 *
 * HOW TO USE:
 * 1. Open https://script.new (signed into your Google account)
 * 2. Delete the default empty function and paste this entire file
 * 3. Click the "Run" button at the top (choose function: createProject28Forms)
 * 4. Click "Review permissions" -> choose your Google account -> Allow
 * 5. Copy BOTH live Form URLs printed in the Execution Log at the bottom!
 */
function createProject28Forms() {
  var researchForm = createUserResearchForm_();
  var susForm = createEvaluationSusForm_();

  Logger.log('======================================================');
  Logger.log('1) USER RESEARCH FORM (Share with 8-10 participants):');
  Logger.log('   Share URL : ' + researchForm.getPublishedUrl());
  Logger.log('   Edit URL  : ' + researchForm.getEditUrl());
  Logger.log('');
  Logger.log('2) POST-EVALUATION SUS & FATIGUE FORM (10-15 users):');
  Logger.log('   Share URL : ' + susForm.getPublishedUrl());
  Logger.log('   Edit URL  : ' + susForm.getEditUrl());
  Logger.log('======================================================');
}

function createUserResearchForm_() {
  var form = FormApp.create('Project 28: Eye-Gaze Cursor — User Research & Consent Survey');
  form.setDescription(
    'Final-Year BSSE HCI Project: Eye-Gaze Controlled Cursor for Hands-Free Computing.\n\n' +
    'Purpose: Understand real computer interaction barriers, assistive needs, setup expectations, ' +
    'and privacy preferences to guide our hands-free webcam cursor design.\n' +
    'Ethics & Privacy: Participation is completely voluntary. You may skip any optional question or stop anytime. ' +
    'No real names or identifying medical records are published; responses are anonymized (P01, P02, ...).'
  );
  form.setCollectEmail(false);
  form.setProgressBar(true);

  // Section 1: Informed Consent
  form.addSectionHeaderItem().setTitle('Section 1: Informed Consent');
  form.addCheckboxItem()
    .setTitle('Participant Consent Confirmation')
    .setChoiceValues([
      'I have read the study information above, understand participation is voluntary, and agree for my anonymized responses to be used in this academic HCI project.'
    ])
    .setRequired(true);

  // Section 2: Context & Background
  form.addPageBreakItem().setTitle('Section 2: Background & Computer Context');

  form.addMultipleChoiceItem()
    .setTitle('Which best describes your perspective? (Helps us report participant roles honestly)')
    .setChoiceValues([
      'Person with ongoing limited hand/upper-limb mobility',
      'Person with temporary hand/wrist injury, tremor, or strain',
      'Caregiver or family assistant supporting a user with limited hand mobility',
      'Occupational therapist / accessibility or HCI specialist',
      'General computer user interested in hands-free interaction'
    ])
    .showOtherOption(true)
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('How often do you use a laptop or desktop computer?')
    .setChoiceValues(['Daily', 'Several times a week', 'Once a week or less', 'Rarely / need assistance'])
    .setRequired(true);

  form.addCheckboxItem()
    .setTitle('Which input devices or assistive adaptations do you currently use?')
    .setChoiceValues([
      'Standard mouse',
      'Laptop trackpad',
      'Physical keyboard',
      'On-screen keyboard',
      'Voice typing / dictation',
      'Trackball / ergonomic mouse / switch',
      'Caregiver or assistant help'
    ])
    .showOtherOption(true);

  form.addMultipleChoiceItem()
    .setTitle('Do you wear glasses or contact lenses while using a computer?')
    .setChoiceValues(['Yes — glasses', 'Yes — contact lenses', 'No'])
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Describe your typical computer setup (desk/wheelchair/bed, room lighting, distance from screen):');

  // Section 3: Current Tasks & Pain Points
  form.addPageBreakItem().setTitle('Section 3: Tasks & Challenges');

  form.addParagraphTextItem()
    .setTitle('Which everyday computer tasks feel hardest, slowest, or most tiring with a standard mouse and keyboard?')
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Think of a recent frustrating computer experience — what happened step by step, and how did you work around it?');

  form.addGridItem()
    .setTitle('How important is each hands-free task to you? (1 = Not Important, 5 = Essential)')
    .setRows([
      'Browsing web pages and scrolling',
      'Typing text with an on-screen keyboard',
      'Controlling presentation slides',
      'Using an online learning platform (lessons & quizzes)',
      'Playing simple games'
    ])
    .setColumns(['1 (Low)', '2', '3 (Moderate)', '4', '5 (Essential)'])
    .setRequired(true);

  // Section 4: Gaze Interaction Expectations & Privacy
  form.addPageBreakItem().setTitle('Section 4: Gaze Interaction, Comfort & Privacy');

  form.addMultipleChoiceItem()
    .setTitle('How long of a calibration/setup process would feel acceptable before you lose patience?')
    .setChoiceValues([
      'Under 30 seconds',
      '30 to 60 seconds',
      '1 to 2 minutes',
      'More than 2 minutes if accuracy improves'
    ])
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('How should the system clearly show you that eye tracking is working — or that it has lost your face/eyes?');

  form.addCheckboxItem()
    .setTitle('What would help prevent accidental clicks when you are just looking around to read?')
    .setChoiceValues([
      'Visible loading/progress ring before a click triggers',
      'Ability to cancel a click simply by looking away',
      'Adjustable dwell speed (slower or faster)',
      'One-button Pause / Resume control',
      'Larger spacing between clickable buttons'
    ])
    .showOtherOption(true);

  form.addParagraphTextItem()
    .setTitle('What makes small buttons or on-screen keyboards difficult, and would magnifying small buttons help?');

  form.addParagraphTextItem()
    .setTitle('How do you feel about using your webcam for eye tracking? What privacy assurances do you need?')
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('If you could improve ONE thing about hands-free computing tools, what would make the biggest difference?');

  return form;
}

function createEvaluationSusForm_() {
  var form = FormApp.create('Project 28: Usability Evaluation — SUS, Fatigue & Post-Test Feedback');
  form.setDescription(
    'Post-Test Questionnaire for Project 28 (Eye-Gaze Controlled Cursor).\n' +
    'Please answer honestly based on your experience completing the hands-free tasks. ' +
    'There are no right or wrong answers — we are evaluating the software, never you.'
  );
  form.setCollectEmail(false);
  form.setProgressBar(true);

  form.addTextItem()
    .setTitle('Anonymized Participant ID (assigned by researcher, e.g. P01)')
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('Which tracking mode did you use during evaluation?')
    .setChoiceValues([
      'Real Webcam Tracking (MediaPipe)',
      'Disclosed Simulation Mode (Mouse Proxy)'
    ])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('Did you wear glasses during the test?')
    .setChoiceValues(['Yes', 'No'])
    .setRequired(true);

  // Standard 10 SUS Statements (Brooke, 1996)
  form.addPageBreakItem().setTitle('System Usability Scale (SUS)');
  var susItems = [
    'Q1. I think that I would like to use this system frequently.',
    'Q2. I found the system unnecessarily complex.',
    'Q3. I thought the system was easy to use.',
    'Q4. I think that I would need the support of a technical person to be able to use this system.',
    'Q5. I found the various functions in this system were well integrated.',
    'Q6. I thought there was too much inconsistency in this system.',
    'Q7. I would imagine that most people would learn to use this system very quickly.',
    'Q8. I found the system very cumbersome to use.',
    'Q9. I felt very confident using the system.',
    'Q10. I needed to learn a lot of things before I could get going with this system.'
  ];

  for (var i = 0; i < susItems.length; i++) {
    form.addScaleItem()
      .setTitle(susItems[i])
      .setBounds(1, 5)
      .setLabels('Strongly Disagree', 'Strongly Agree')
      .setRequired(true);
  }

  // Fatigue & Open-Ended Interview
  form.addPageBreakItem().setTitle('Comfort, Fatigue & Open-Ended Feedback');

  form.addScaleItem()
    .setTitle('Overall Eye & Neck Fatigue Rating during the tasks')
    .setBounds(1, 5)
    .setLabels('1 = Very Comfortable / No Strain', '5 = Very Tiring / Uncomfortable')
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('1. Which task felt easiest, and which felt most frustrating or slow?')
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('2. Did the dwell selection timing feel too fast, too slow, or comfortable?');

  form.addParagraphTextItem()
    .setTitle('3. Did any unintended clicks happen, and what helped you recover?');

  form.addParagraphTextItem()
    .setTitle('4. What single improvement would make this system significantly better for daily use?');

  return form;
}
