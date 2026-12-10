import json
from typing import Any, Dict
from groq import Groq
from app.config import DEFAULT_MODEL_NAME, GROQ_API_KEY, LLM_SETTINGS
from app.prompts import SYSTEM_PROMPT, USER_PROMPT


def analyze_resume_text(resume_text: str, model_name: str = DEFAULT_MODEL_NAME) -> Dict[str, Any]:
    cleaned_text = resume_text.strip()
    if not cleaned_text:
        raise ValueError("Resume text cannot be empty.")

    if not GROQ_API_KEY:
        raise ValueError(
            "GROQ_API_KEY is not configured. Set it in backend/.env or your environment variables."
        )

    formatted_prompt = USER_PROMPT.format(resume_text=cleaned_text)
    client = Groq(api_key=GROQ_API_KEY)

    try:
        completion = client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": formatted_prompt},
            ],
            response_format={"type": "json_object"},
            temperature=LLM_SETTINGS["temperature"],
            top_p=LLM_SETTINGS["top_p"],
        )

        content = completion.choices[0].message.content or ""
        result = json.loads(content)

        if result.get("is_resume") is False:
            reason = result.get("rejection_reason") or (
                "The uploaded document does not appear to be a resume or CV. Please upload a valid resume."
            )
            raise ValueError(reason)

        result.pop("is_resume", None)
        result.pop("rejection_reason", None)
        return result

    except ValueError:
        raise
    except json.JSONDecodeError as err:
        raise ValueError(f"AI model failed to generate valid JSON format: {err}") from err
    except Exception as err:
        raise RuntimeError(f"Failed to communicate with Groq API: {err}") from err
