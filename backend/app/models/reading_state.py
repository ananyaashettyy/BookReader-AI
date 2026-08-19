class ReadingState:
    def __init__(self, queue, current_index=0):
        self.queue = queue
        self.current_index = current_index
        self.is_reading = False

    def current(self):
        if not self.queue:
            return None
        if self.current_index >= len(self.queue):
            return None
        return self.queue[self.current_index]

    def next(self):
        if self.current_index < len(self.queue) - 1:
            self.current_index += 1
            return self.current()
        return None

    def previous(self):
        if self.current_index > 0:
            self.current_index -= 1
            return self.current()
        return self.current()

    def start(self):
        self.is_reading = True
        return self.current()

    def pause(self):
        self.is_reading = False
        return self.current()

    def resume(self):
        self.is_reading = True
        return self.current()
