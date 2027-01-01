const researchDemos = [
  {
    id: 'provia', key: 'provia2026', name: 'PROVIA', area: 'Procedural understanding',
    task: 'Online mistake detection',
    title: 'Recognizing a step is not the same as accepting progress.',
    question: 'How can a model detect a procedural mistake online, without seeing what happens next?',
    method: 'PROVIA keeps the factual history of performed steps separate from accepted procedural progress. It updates a procedure-state posterior as the video arrives and turns accumulated mistake evidence into alarms.',
    reading: 'The left panel is the egocentric recording. The right panel contains outputs available at that stream time. Blue ticks mark decoded step completions; red triangles mark alarms.',
    caveat: 'This source replay is already accelerated 30x. The green/red annotation strip is ground truth for comparison, not model input. One recording is not an aggregate performance result.',
    provenance: 'Public CaptainCook4D replay; original timing retained; GIF converted to MP4.',
    source: 'https://github.com/Kratos-Wen/PROVIA#demo',
    paperTitle: 'PROVIA: Procedure State Tracking for Online Mistake Detection in Egocentric Videos',
    paper: 'https://arxiv.org/abs/2609.20638',
    code: 'https://github.com/Kratos-Wen/PROVIA',
    video: 'assets/media/provia.mp4', duration: 23, poster: 'assets/media/provia-poster.jpg',
    chapters: [
      {time: 0, label: 'Incoming observations', detail: 'Blue ticks mark the steps the model has detected as complete so far.'},
      {time: 6.7, label: 'Alarm evidence', detail: 'The dashed line marks the threshold on the normalized plot. Each red triangle marks an alarm.'},
      {time: 20, label: 'History over a trial', detail: 'The growing history shows multiple mistakes and alarms, not only the first event.'}
    ]
  },
  {
    id: 'impact', key: 'impact2026', name: 'IMPACT', area: 'Procedural understanding',
    task: 'Assembly actions and states',
    title: 'Actions, component states, and mistakes in one recording.',
    question: 'What must be annotated to understand an assembly beyond its action labels?',
    method: 'IMPACT connects synchronized views of industrial assembly with annotations at multiple temporal and semantic granularities, including hand actions, component states, and procedural anomalies.',
    reading: 'In the upper example (Model A), the green rows track hand actions and the yellow grid lists component states. Holding a part does not tell us whether it is installed.',
    caveat: 'This is a dataset annotation demonstration. Its visible fields should not be interpreted as accuracy measurements or predictions from a newly deployed model.',
    provenance: 'Complete public 10-second annotation demo; audio omitted in the web copy.',
    source: 'https://github.com/Kratos-Wen/IMPACT/blob/main/website/assets/videos/annotation_demo.mp4',
    paperTitle: 'IMPACT: A Dataset for Multi-Granularity Human Procedural Action Understanding in Industrial Assembly',
    paper: 'https://arxiv.org/abs/2604.10409',
    code: 'https://github.com/Kratos-Wen/IMPACT',
    dataset: 'https://huggingface.co/datasets/KratosWen/IMPACT',
    video: 'assets/media/impact-annotation.mp4', duration: 10, poster: 'assets/media/impact-poster.jpg',
    chapters: [
      {time: 0, label: 'Video and annotations', detail: 'Two examples pair the visible assembly with structured annotation panels.'},
      {time: 3, label: 'Holding the gearbox', detail: 'At 0:03 in Model A, the left hand holds the gearbox. The lever is already installed.'},
      {time: 4, label: 'Hand-level interactions', detail: 'At 0:04 in Model A, the right hand aligns a tool while the left hand holds the assembly.'},
      {time: 6, label: 'Action and state', detail: 'At 0:06 in the upper example, the left hand holds the lever. The yellow grid marks it as installed.'}
    ]
  },
  {
    id: 'segment-to-act', key: 'segmenttoact2025', name: 'Segment-to-Act', area: 'Robust perception',
    task: 'Action-guided segmentation',
    title: 'Segment the object involved in the action, despite imperfect supervision.',
    question: 'How do noisy language prompts and inaccurate training masks affect action-based video segmentation?',
    method: 'ActiSeg-NL evaluates textual, boundary, and mixed annotation noise. A Parallel Mask Head Mechanism addresses mask noise, alongside comparisons of noise-robust learning strategies.',
    reading: 'The panels show segmentation overlays for different methods on the same clips. The condition heading changes between Noise-60, Mask-15, and Mask-21; method names are printed beneath each panel.',
    caveat: 'These are qualitative comparisons under different training-noise settings. Scores printed in the source video are not live, per-frame confidence values; consult the paper for their evaluation definition.',
    provenance: 'Complete public supplementary video; original comparisons and timing retained.',
    source: 'https://github.com/mylwx/ActiSeg-NL',
    paperTitle: 'Segment-to-Act: Label-Noise-Robust Action-Prompted Video Segmentation Towards Embodied Intelligence',
    paper: 'https://arxiv.org/abs/2509.16677',
    code: 'https://github.com/mylwx/ActiSeg-NL',
    resourceSummary: 'Action-guided video segmentation with noisy labels',
    video: 'assets/media/segment-to-act.mp4', duration: 48, poster: 'assets/media/segment-to-act-opening.webp',
    chapters: [
      {time: 0, label: 'Two sources of noise', detail: 'Both panels show the same dishwashing clip. On the left, "scourer" replaces "sink" in the prompt. On the right, only the mask changes.'},
      {time: 3, label: 'Noise-60 comparison', detail: 'The source compares GCE, Co-teaching, and APL on the same action-conditioned frames.'},
      {time: 21, label: 'Mask-15 comparison', detail: 'PMHM appears alongside the baselines under perturbed-mask supervision.'},
      {time: 33, label: 'Mask-21 comparison', detail: 'The condition changes again; inspect foreground coverage and leakage separately.'}
    ]
  },
  {
    id: 'impact-scribe', key: 'impactScribe2026', name: 'IMPACT-Scribe', area: 'Human-in-the-loop learning',
    task: 'Action boundary correction',
    title: 'A local correction should improve a coherent temporal annotation.',
    question: 'Where should an annotator spend effort when action boundaries are uncertain?',
    method: 'Boundary scribbles become local supervision. A cost-aware query planner proposes useful corrections, accepted edits constrain the full sequence, and correction history informs later interactions.',
    reading: 'The timeline shows dense action segments. Suggestions identify a boundary to inspect; the annotator can accept it, merge a span, or revise an action label.',
    caveat: 'This is a recorded human-in-the-loop interaction, not autonomous annotation. The video illustrates operations; annotation efficiency is evaluated separately in the paper.',
    provenance: 'Excerpt from 00:16 onward in the public screen recording; subsequent timing unchanged.',
    source: 'https://github.com/BanzQians/IMPACT_SCRIBE#demo',
    paperTitle: 'IMPACT-Scribe: Interactive Temporal Action Segmentation with Boundary Scribbles and Query Planning',
    paper: 'https://arxiv.org/abs/2605.01668',
    code: 'https://github.com/BanzQians/IMPACT_SCRIBE',
    resourceSummary: 'Interactive correction of action boundaries',
    video: 'assets/media/impact-scribe.mp4', duration: 34, poster: 'assets/media/impact-scribe-poster.jpg',
    chapters: [
      {time: 1, label: 'Action timeline', detail: 'Each colored block represents an action segment. A boundary marks where one segment ends and the next begins.'},
      {time: 2.4, label: 'A proposed boundary', detail: 'Near frame 2486, the annotator can refine the boundary, accept it, or merge the segments.'},
      {time: 9, label: 'Revise the segmentation', detail: 'The annotation changes through local edits and merging.'},
      {time: 15.3, label: 'An accepted correction', detail: 'At frame 1139, both segments carry the same action label: removing the rotor assembly.'},
      {time: 27.8, label: 'Revise an action label', detail: 'A selected segment can also receive a corrected action label.'}
    ]
  },
  {
    id: 'impact-hoi', key: 'impactHoi2026', name: 'IMPACT-HOI', area: 'Human-in-the-loop learning',
    task: 'Hand-object event labeling',
    title: 'Build an interaction event without overwriting what is already confirmed.',
    question: 'How can an annotation assistant help when only some fields of a hand-object event are known?',
    method: 'IMPACT-HOI maintains a partial event for each hand. It links onset, verb, noun, and object grounding while preserving confirmed fields and deciding when to ask for human input.',
    reading: 'The two hand timelines remain separate. The editor shows the current event fields and their confirmation state; boxes connect an event to objects visible in the frame.',
    caveat: 'This is a supervised annotation workflow. A completed event reflects human confirmation as well as assistance, not fully automatic HOI recognition.',
    provenance: 'Complete public screen recording; timing retained; audio omitted in the web copy.',
    source: 'https://github.com/541741106/IMPACT_HOI',
    paperTitle: 'IMPACT-HOI: Supervisory Control for Onset-Anchored Partial HOI Event Construction',
    paper: 'https://arxiv.org/abs/2605.01666',
    code: 'https://github.com/541741106/IMPACT_HOI',
    resourceSummary: 'Hand-object event annotation in first-person video',
    video: 'assets/media/impact-hoi.mp4', duration: 107, poster: 'assets/media/impact-hoi-poster.jpg',
    chapters: [
      {time: 9, label: 'Separate hand timelines', detail: 'The first event appears on the lower track for the right hand. The upper track for the left hand stays empty.'},
      {time: 14.4, label: 'Anchor the event onset', detail: 'An event is created for the right hand before all semantic fields are complete.'},
      {time: 28.6, label: 'Confirm the label', detail: 'The right hand picks up an anti-vibration handle. The label is confirmed, but the object box is still missing at frame 12.'},
      {time: 43, label: 'Ground the object', detail: 'At frame 12, the green box around the handle overlaps the blue box around the right hand.'},
      {time: 71.6, label: 'Continue the supervision loop', detail: 'The annotator can confirm the verb before choosing the object.'}
    ]
  },
  {
    id: 'impact-cycle', key: 'impactCycle2026', name: 'IMPACT-CYCLE', area: 'Human-in-the-loop learning',
    task: 'Long-video claim verification',
    title: 'Treat video semantics as claims that can be checked and corrected.',
    question: 'How can a long-video semantic memory remain revisable rather than freezing its first predictions?',
    method: 'The framework represents semantic content as typed claims with dependencies and provenance. Local grounding, temporal consistency, and a global semantic audit provide complementary checks.',
    reading: 'The recording moves between scene-graph inspection, an object region, and validation dialogues. Claim-level details remain visible alongside the video evidence.',
    caveat: 'The clip is an interface demonstration of verification and correction. Displayed audit scores are not independent ground-truth guarantees.',
    provenance: 'Complete public demonstration; original timing and audio retained.',
    source: 'https://github.com/MKong17/IMPACT_CYCLE',
    paperTitle: 'IMPACT-CYCLE: A Contract-Based Multi-Agent System for Claim-Level Supervisory Correction of Long-Video Semantic Memory',
    paper: 'https://arxiv.org/abs/2604.20136',
    code: 'https://github.com/MKong17/IMPACT_CYCLE',
    resourceSummary: 'Checking and revising claims about long videos',
    video: 'assets/media/impact-cycle.mp4', duration: 49, poster: 'assets/media/impact-cycle-poster.jpg',
    chapters: [
      {time: 7, label: 'From frame to graph', detail: 'The living room on the left is the input. As the scene graph loads, the two tables on the right fill with objects and their relationships.'},
      {time: 15, label: 'Ground a graph element', detail: 'A selected region connects an object in the video to its semantic representation.'},
      {time: 24, label: 'Read a spatial claim', detail: 'The first row says person 2 is to the left of person 1. Check the numbered boxes in the scene.'},
      {time: 27, label: 'Inspect validation evidence', detail: 'Dialogue, question-answer details, and validation summaries are shown together.'},
      {time: 45, label: 'Check the same claim', detail: 'The verifier says person 2 is not left of person 1. The follow-up about the opposite relation returns an invalid response.'}
    ]
  },
  {
    id: 'coref-gs', key: 'corefgs2026', name: 'CoRef-GS', area: 'Embodied perception',
    task: 'Multi-robot scene mapping',
    title: 'Ground a reference across maps built by different robots.',
    question: 'Can independently observed regions support a shared, language-grounded scene representation?',
    method: 'CoRef-GS aligns and integrates local semantic Gaussian maps while retaining referring information. Spatial relations are interpreted from the querying robot\'s viewpoint.',
    reading: 'The video distinguishes real and simulated observations, explains calibration, and shows local instance maps aligned into a shared coordinate frame.',
    caveat: 'Real-world and simulated sequences are labeled in the source. The calibration and map views explain the representation; they are not a live navigation interface.',
    provenance: 'Complete public project video; original timing and audio retained.',
    source: 'https://github.com/ruojiruoli17/CoRef-GS#demo',
    paperTitle: 'CoRef-GS: Cooperative Referring Gaussian Splatting for Multi-Agent Scene Understanding',
    paper: 'https://arxiv.org/abs/2609.20586',
    video: 'assets/media/coref-gs.mp4', duration: 84, poster: 'assets/media/coref-gs-opening.webp', posterTime: 2,
    chapters: [
      {time: 0, label: 'Cooperative referring', detail: 'How can two robots use different views of a room to locate the same object?'},
      {time: 2, label: 'The sofa in the back', detail: '"In the back" depends on where the robot stands. After map alignment, the red overlay marks the sofa in the querying robot\'s view.'},
      {time: 12.5, label: 'Complementary real views', detail: 'Two robots observe different regions of the same physical environment.'},
      {time: 25, label: 'Simulation setting', detail: 'The source explicitly separates the simulated scene from the real-world example.'},
      {time: 50, label: 'Temporal calibration', detail: 'Synchronization precedes interpreting measurements in a shared frame.'},
      {time: 75, label: 'Shared instance maps', detail: 'Local maps are aligned; colors distinguish instances in the displayed maps.'}
    ]
  },
  {
    id: 'interedit', key: 'interedit2026', name: 'InterEdit', area: 'Human motion',
    task: 'Two-person motion editing',
    title: 'Edit the interaction, not just one person\'s motion.',
    question: 'Can a language instruction change a two-person activity coherently?',
    method: 'InterEdit studies text-guided dyadic motion editing. This example changes a handshake into a game of rock-paper-scissors, with both people participating in the edited interaction.',
    reading: 'Left: the source handshake. Right: the edited motion. The pair is replayed together to make the change in interaction directly visible.',
    caveat: 'These are rendered motion sequences, not camera footage. This single qualitative pair does not establish success across all instructions.',
    provenance: 'Matched public example 1; empty upper margins removed; clips start together and stop at the shorter source duration. Playback speed unchanged.',
    source: 'https://github.com/YNG916/InterEdit#dual-person-motion-editing-demos',
    paperTitle: 'InterEdit: Navigating Text-Guided 3D Dyadic Human Motion Editing',
    paper: 'https://arxiv.org/abs/2603.13082',
    code: 'https://github.com/YNG916/InterEdit',
    resourceSummary: 'Text-guided editing of two-person motion',
    video: 'assets/media/interedit.mp4', duration: 3, poster: 'assets/media/interedit-poster.jpg', aspect: '10 / 3',
    comparison: ['Source: handshake', 'Edited: rock-paper-scissors'],
    chapters: [
      {time: 0, label: 'Source and edited interaction', detail: 'Both sequences begin together; compare the relation between the two people.'},
      {time: 1, label: 'Coordinated gesture', detail: 'The edit replaces a handshake with a game of rock-paper-scissors.'}
    ]
  },
  {
    id: 'rolo', key: 'rolo2026', name: 'ROLO', area: 'Embodied perception',
    task: 'Panoramic object localization',
    title: 'Find the referred target in a panoramic observation.',
    question: 'How can a robot connect a language reference to a target in a full panoramic view?',
    method: 'ROLO studies open-vocabulary panoramic referring segmentation in the native equirectangular representation, with downstream embodied target acquisition and inspection.',
    reading: 'The source alternates between panoramic inputs, target localization, depth views, and robot demonstrations in indoor and outdoor scenes.',
    caveat: 'The video is an edited project demonstration, not a continuous trial or a claim of universal navigation reliability.',
    provenance: 'Complete public project video; framing and timing retained.',
    source: 'https://cloudtenacity.github.io/ROLO/',
    paperTitle: 'Robot Only Looks Once: Advancing ERP-Native Open-Vocabulary Panoramic Referring Segmentation for Embodied Target Acquisition and Inspection',
    paper: 'https://arxiv.org/abs/2612.04024',
    code: 'https://github.com/cloudtenacity/ROLO',
    resourceSummary: 'Locating objects in panoramic views from language',
    video: 'assets/media/rolo.mp4', duration: 110, poster: 'assets/media/rolo-poster.jpg',
    chapters: [
      {time: 0, label: 'The green cabinet', detail: 'Which pixels in the parking garage panorama match the phrase "the green cabinet"?'},
      {time: 22, label: 'Panoramic reference', detail: 'The output highlights the green cabinet in red inside the white box.'},
      {time: 52, label: 'Physical target acquisition', detail: 'The robot demonstration retains the reference to the green cabinet.'},
      {time: 67, label: 'Relational description', detail: 'A chair is specified by color and its position relative to a window.'},
      {time: 82, label: 'Outdoor target', detail: 'The demonstration moves to a different scene and a different target description.'}
    ]
  }
];

// Coordinates use the full video frame, in thousandths, just like shared views.
const demoFrameDetails = [
  {
    id: 'segment-to-act', time: 0,
    caption: ['The same dishwashing clip has two kinds of label noise: a wrong word in the ', 'text prompt', ' or a distorted ', 'mask', '.'],
    // The two panels occupy the same row of the opening slide.
    viewHeights: [220, 220],
    views: [
      ['Text prompt', 'Wrong word', '2,250,594'],
      ['Mask', 'Altered shape', '2,750,594']
    ]
  },
  {
    id: 'impact-cycle', time: 24, compare: 45,
    caption: ['The ', 'first row', ' says person 2 is to the left of person 1. Check the ', 'numbered boxes', ' against that claim.'],
    viewHeights: [120, 194],
    views: [
      ['Graph', '2 left of 1', '4,854,402'],
      ['Scene', 'People 2 and 1', '4,316,380']
    ]
  },
  {
    id: 'impact-cycle', time: 45, compare: 24,
    caption: ['The ', 'verifier', ' says person 2 is not left of person 1. Compare the ', 'numbered boxes', ' with that answer.'],
    viewHeights: [120, 194],
    views: [
      ['Verifier', '2 left of 1? No', '4,616,280'],
      ['Scene', 'People 2 and 1', '4,316,362']
    ]
  },
  {
    id: 'impact-hoi', time: 28.6, compare: 43,
    caption: ['The ', 'blue box', ' marks the right hand. The label names the anti-vibration handle, but the ', 'grounding panel', ' still reports no object box.'],
    viewHeights: [90, 132],
    views: [
      ['Frame 12', 'Right hand', '8,524,337'],
      ['Grounding', 'Pending', '4,500,700']
    ]
  },
  {
    id: 'impact-hoi', time: 43, compare: 28.6,
    caption: ['The ', 'green box', ' now marks the anti-vibration handle. The ', 'grounding panel', ' confirms its location in frame 12.'],
    viewHeights: [90, 132],
    views: [
      ['Frame 12', 'Handle', '8,524,337'],
      ['Grounding', 'Box visible', '4,500,700']
    ]
  },
  {
    id: 'impact-scribe', time: 2.4,
    caption: ['The ', 'yellow box', ' marks a proposed boundary near frame 2486. The ', 'review options', ' include accepting it or merging the segments.'],
    views: [
      ['Timeline', 'Proposal', '4,607,700'],
      ['Review', 'Options', '4,875,875']
    ]
  },
  {
    id: 'impact-scribe', time: 15.3,
    caption: ['The ', 'marker', ' and ', 'confirmation', ' refer to frame 1139. Both segments are labeled as rotor removal.'],
    views: [
      ['Timeline', 'Marker', '4,450,790'],
      ['Accepted', 'Frame 1139', '4,875,875']
    ]
  },
  {
    id: 'impact', time: 3, compare: 6, subject: 'Model A',
    caption: ['The ', 'left hand', ' holds the gearbox. The lever is already ', 'installed', '.'],
    views: [
      ['Left hand', 'Hold gearbox', '8,615,108', 'left'],
      ['Lever state', 'Installed', '8,800,482', 'state']
    ]
  },
  {
    id: 'impact', time: 4, subject: 'Model A',
    caption: ['In Model A, the ', 'right hand', ' aligns a tool while the ', 'left hand', ' steadies the gearbox.'],
    views: [
      ['Right hand', 'Align tool', '8,596,157', 'right'],
      ['Left hand', 'Hold assembly', '8,637,108', 'left']
    ]
  },
  {
    id: 'impact', time: 6, compare: 3, subject: 'Model A',
    caption: ['The ', 'left hand', ' holds the lever. The yellow grid marks it as ', 'installed', '.'],
    views: [
      ['Left hand', 'Hold lever', '8,596,108', 'left'],
      ['Lever state', 'Installed', '8,800,482', 'state']
    ]
  },
  {
    id: 'provia', time: 6.5, compare: 6.7,
    note: 'At stream time 3:16, the sequential statistic is 0.94, below the threshold of 1.13. One alarm so far.',
    views: [
      ['Statistic', '0.94 < 1.13', '2,748,281'],
      ['Stream 3:16', '1 alarm', '4,618,618']
    ]
  },
  {
    id: 'provia', time: 6.7, compare: 6.5,
    note: 'At stream time 3:21, the sequential statistic reaches 1.40, above the threshold of 1.13. A second alarm is raised.',
    caption: ['The ', 'sequential statistic', ' exceeds 1.13. The second ', 'red triangle', ' marks the new alarm.'],
    views: [
      ['Statistic', '1.40 > 1.13', '2,748,281'],
      ['Stream 3:21', '2 alarms', '4,618,618']
    ]
  },
  {
    id: 'rolo', time: 22,
    // Matching regions of the input and output panoramas in this 1280 x 804 frame.
    crops: [[116, 226], [750, 547]],
    // Shared panorama bounds in source pixels, relative to the cabinet center.
    panorama: {left: 146, right: 310, height: 200},
    caption: ['The ', 'green cabinet', ' in the panorama appears inside the ', 'white box', ' in the output.'],
    views: [
      ['Input', 'Green cabinet', '4,139,330'],
      ['Output', 'White box', '4,634,729']
    ]
  },
  {
    id: 'coref-gs', time: 2,
    caption: ['At 0:02, compare ', 'the request', ' for "the sofa in the back" with ', 'the marked sofa', ' after map alignment.'],
    viewHeights: [112, 128],
    views: [
      ['Request', 'Before alignment', '4,595,371'],
      ['Target', 'Aligned views', '4,595,531']
    ]
  },
  {
    id: 'coref-gs', time: 12.5,
    caption: ['', 'Agent A', ' and ', 'Agent B', ' see different parts of the same room.'],
    views: [
      ['Agent A', 'Left view', '2,328,330'],
      ['Agent B', 'Right view', '2,682,330']
    ]
  },
  {
    id: 'coref-gs', time: 75,
    caption: ['In Scene 4, the two ', 'local maps', ' are aligned into one ', 'global map', '.'],
    note: "In Scene 4, Agent B's horizontal strip meets Agent A's vertical section in the global map.",
    // Bound the two rows in the source slide so adjacent scenes stay out of the comparison.
    viewHeights: [154, 180],
    views: [
      ['Scene 4', 'Local maps', '4,609,525'],
      ['Scene 4', 'Global map', '4,609,756']
    ]
  }
];
function demoFrameAt(id, time) {
  return demoFrameDetails.find(detail => detail.id === id && detail.time === time);
}

// Keep links at millisecond precision even when the running clock uses a shorter label.
function demoPosition(id, seconds, compact = false) {
  const ms = Math.round(seconds * 1000);
  const step = id === 'interedit' ? 50 : 100;
  const display = compact ? ms - ms % step : ms;
  const minutes = Math.floor(display / 60000);
  const whole = String(Math.floor(display / 1000) % 60).padStart(2, '0');
  const fraction = String((display % 1000) / 1000).slice(1);
  const label = minutes + ':' + whole + fraction;
  const url = 'https://diwen.ai/demos.html#' + id;
  const time = ms / 1000;
  return {label, url, seconds: time, timed: time ? url + '&t=' + time : url};
}
