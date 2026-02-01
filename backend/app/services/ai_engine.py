# Mock AI Engine
class AIEngine:
    @staticmethod
    def generate_question(phase, context):
        if phase == "phase_1_interview":
            return "Tell me about your experience with React?"
        elif phase == "phase_2_case_study":
            return "Read the case study carefully."
        elif phase == "phase_3_case_qa":
            return "How would you solve the server crash mentioned in the case?"
        elif phase == "phase_4_roleplay":
            return "I am the angry client. Why is the site down?"
        return "Assessment Complete."