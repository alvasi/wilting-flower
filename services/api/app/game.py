"""Hangman rules, with no HTTP.

When a move is illegal (wrong player, wrong phase, third person joining),
raise ValueError. The handler in routers/rooms.py turns that into HTTP 400.
"""

from app.models import (
    Player,
    Role,
    Room,
    RoomStatus,
    Round,
    RoundPhase,
    Seat,
    new_player_id,
)
from app.schemas import PlayerState, RoomState, RoundState
from app.store import RoomStore


def create_room(
    store: RoomStore,
    player_name: str,
    game_id: str = "wilting-flower",
) -> Room:
    room = Room(
        code=store.new_code(),
        game_id=game_id,
        host=Player(id=new_player_id(), name=player_name),
    )
    store.save(room)
    return room


def join_room(room: Room, player_name: str) -> None:
    if room.guest is not None or room.status != RoomStatus.WAITING:
        raise ValueError("room is full")
    guest = Player(id=new_player_id(), name=player_name)
    room.guest = guest
    room.status = RoomStatus.PLAYING
    room.rounds.append(
        Round(
            number=1,
            setter_id=room.host.id,
            guesser_id=guest.id,
            phase=RoundPhase.AWAITING_WORD,
        )
    )


def set_word(room: Room, player_id: str, word: str) -> None:
    round_ = room.current_round
    if round_ is None:
        raise ValueError("no active round")
    if round_.phase != RoundPhase.AWAITING_WORD:
        raise ValueError("round is not waiting for a word")
    if player_id != round_.setter_id:
        raise ValueError("only the setter can set the word")
    round_.secret_word = word.upper()
    round_.phase = RoundPhase.GUESSING
    round_.hint_requested = False
    round_.hint_typing = False
    round_.hint_text = None


def request_hint(room: Room, player_id: str) -> None:
    round_ = room.current_round
    if round_ is None or round_.secret_word is None:
        raise ValueError("no word to hint")
    if round_.phase != RoundPhase.GUESSING:
        raise ValueError("hints are only available while guessing")
    if player_id != round_.guesser_id:
        raise ValueError("only the guesser can ask for a hint")
    round_.hint_requested = True
    round_.hint_text = None
    round_.hint_typing = False


def set_hint_typing(room: Room, player_id: str, typing: bool) -> None:
    round_ = room.current_round
    if round_ is None or round_.secret_word is None:
        raise ValueError("no word to hint")
    if round_.phase != RoundPhase.GUESSING:
        raise ValueError("hints are only available while guessing")
    if player_id != round_.setter_id:
        raise ValueError("only the setter can signal hint typing")
    round_.hint_typing = typing


def send_hint(room: Room, player_id: str, text: str) -> None:
    round_ = room.current_round
    if round_ is None or round_.secret_word is None:
        raise ValueError("no word to hint")
    if round_.phase != RoundPhase.GUESSING:
        raise ValueError("hints are only available while guessing")
    if player_id != round_.setter_id:
        raise ValueError("only the setter can send a hint")
    round_.hint_text = text
    round_.hint_requested = False
    round_.hint_typing = False


def guess_letter(room: Room, player_id: str, letter: str) -> None:
    round_ = room.current_round
    if round_ is None or round_.secret_word is None:
        raise ValueError("no word to guess")
    if round_.phase != RoundPhase.GUESSING:
        raise ValueError("round is not accepting guesses")
    if player_id != round_.guesser_id:
        raise ValueError("only the guesser can guess")

    guess = letter.upper()
    if guess in round_.guessed_letters:
        raise ValueError("letter already guessed")

    round_.guessed_letters.append(guess)
    if guess not in round_.secret_word:
        round_.wrong_guesses += 1
        if round_.wrong_guesses >= round_.max_wrong_guesses:
            round_.phase = RoundPhase.SETTER_WON
            _player_by_id(room, round_.setter_id).wins += 1
        return

    letters = [ch for ch in round_.secret_word if ch.isalpha()]
    if letters and all(ch in round_.guessed_letters for ch in letters):
        round_.phase = RoundPhase.GUESSER_WON
        _player_by_id(room, round_.guesser_id).wins += 1


def start_next_round(room: Room) -> None:
    round_ = room.current_round
    if round_ is None:
        raise ValueError("no active round")
    if round_.phase not in (RoundPhase.GUESSER_WON, RoundPhase.SETTER_WON):
        raise ValueError("round is not finished")
    if room.guest is None:
        raise ValueError("guest required")

    room.rounds.append(
        Round(
            number=round_.number + 1,
            setter_id=round_.guesser_id,
            guesser_id=round_.setter_id,
            phase=RoundPhase.AWAITING_WORD,
        )
    )


def to_room_state(room: Room, player_id: str) -> RoomState:
    you_are: Seat | None = None
    if player_id == room.host.id:
        you_are = Seat.HOST
    elif room.guest is not None and player_id == room.guest.id:
        you_are = Seat.GUEST

    your_role: Role | None = None
    round_ = room.current_round
    round_state: RoundState | None = None
    if round_ is not None:
        if player_id == round_.setter_id:
            your_role = Role.SETTER
        elif player_id == round_.guesser_id:
            your_role = Role.GUESSER
        round_state = RoundState(
            number=round_.number,
            phase=round_.phase,
            setter_id=round_.setter_id,
            guesser_id=round_.guesser_id,
            masked_word=_mask(round_.secret_word, round_.guessed_letters),
            guessed_letters=list(round_.guessed_letters),
            wrong_guesses=round_.wrong_guesses,
            max_wrong_guesses=round_.max_wrong_guesses,
            hint_requested=round_.hint_requested,
            hint_typing=round_.hint_typing,
            hint_text=round_.hint_text,
        )

    return RoomState(
        code=room.code,
        game_id=room.game_id,
        status=room.status,
        host=_player_state(room.host),
        guest=_player_state(room.guest) if room.guest else None,
        you_are=you_are,
        your_role=your_role,
        current_round=round_state,
    )


def _player_by_id(room: Room, player_id: str) -> Player:
    if room.host.id == player_id:
        return room.host
    if room.guest is not None and room.guest.id == player_id:
        return room.guest
    raise ValueError("unknown player")


def _player_state(player: Player) -> PlayerState:
    return PlayerState(id=player.id, name=player.name, wins=player.wins)


def _mask(secret: str | None, guessed: list[str]) -> str | None:
    if secret is None:
        return None
    # Spaces stay visible so phrases read as separate words; only letters hide.
    return "".join(
        ch if ch == " " or ch in guessed else "_" for ch in secret
    )
