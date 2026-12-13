from enum import Enum


class RegexPhoneNumber(Enum):
    PHONE_NUMBER = (
        r'^\+?[0-9 ()\-]{3,17}$',
        'Invalid phone number',
    )

    def __init__(self, pattern:str, msg:str ):
        self.pattern = pattern
        self.msg = msg
