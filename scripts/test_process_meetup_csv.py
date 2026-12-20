"""Self-check de rsvp_timing: python scripts/test_process_meetup_csv.py"""
from process_meetup_csv import rsvp_timing

assert rsvp_timing([]) is None
assert rsvp_timing([10]) is None                                   # 1 sola reserva: no hay porcentaje honesto
assert rsvp_timing([17, 10]) == {"kind": "early", "pct": 100}
assert rsvp_timing([8, 0]) == {"kind": "last_minute", "pct": 50}
assert rsvp_timing([3, 4]) is None                                  # ni madrugador ni último minuto
assert rsvp_timing([0, 1, 9]) == {"kind": "last_minute", "pct": 67}
print("[OK] rsvp_timing")
