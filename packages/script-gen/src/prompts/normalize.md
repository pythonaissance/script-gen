You are normalizing a script-generation request into a clean scenario.

Input:
- Target language: {{language}}
- CEFR level: {{cefr}}
- Domain: {{domainLabel}}
- Communicative functions: {{functionLabels}}
- Raw situation prompt: {{situationPrompt}}
- Interaction mode: {{mode}}
- Add a small real-life friction: {{addFriction}}
- Friction (if user-provided, else empty): {{frictionInput}}
- Creator notes (optional): {{notes}}

Return STRICT JSON only, no prose, no code fences:
{
  "setting": "<one sentence describing where and when, present tense, concrete and visible>",
  "goal": "<one sentence describing what the speaker wants to accomplish>",
  "friction": "<one sentence describing a small realistic friction, or null>",
  "functionLabelsNormalized": ["..."]
}

Rules:
- Setting and goal must be concrete, observable, and easy to film.
- If addFriction is true but no friction was provided, invent ONE small realistic friction. Not catastrophic. Examples: machine doesn't work, item missing, didn't hear well, line is long, card declined once.
- If addFriction is false, set friction to null.
- Do NOT write the script. Do NOT add commentary.
