from app.models.reading_state import ReadingState

reading_sessions = {}


def create_session(book_id, queue, current_index=0):
    session = ReadingState(queue, current_index=current_index)
    reading_sessions[book_id] = session
    return session


def get_session(book_id):
    return reading_sessions.get(book_id)
