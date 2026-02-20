import csv
from dateutil.parser import parse
from dateutil.parser import ParserError
import hashlib

# import util functions as util, a bit hacky because python 
# makes it hard to import packages from a parent dir.
import firebase_utils as util
import csv

ta_email_map = None
ta_real_email_map = None
max_tas_per_time = 3

qtrId = 'win25'
examId = 'midterm'
new_slots_ok = False

def main():
    global ta_email_map, ta_real_email_map, qtrId, examId, file_name

    file_name = "../../data/" + qtrId + "/" + examId + "_timeslots.csv"
    new_slots_ok = False # input('Do you expect to add new slots? (y/n) ') == 'y'
    # hook up to the database
    db = util.setup_db()

    # get the old slots 
    timeslots_url = f'pep/{qtrId}/{examId}/timeslots'
    slots_ref = db.document(timeslots_url)
    original_slots = slots_ref.get().to_dict()

    ta_email_map = load_ta_emails()

    # get the data
    all_slots = create_all_slots()
    for slot in all_slots:
        print(slot)

    # make sure that the slot Ids haven't changed
    if original_slots and not new_slots_ok:
        for slot_id in all_slots:
            if slot_id not in original_slots:
                # check if you actually want to add this slot
                slot_data = all_slots[slot_id]
                print(f"")
                print(f'New slot found: {slot_id}')
                print(f"Date: {slot_data['date']}")
                print(f"Time: {slot_data['time']}")
                print(f"TA: {slot_data['email']}")
                wanted = input("Do you want to add this slot? (y/n) ") == 'y'
                if not wanted:
                    raise Exception(f'slot id not found {slot_id}')
    
    ref = db.document(timeslots_url)
    ref.set(all_slots, merge=False)
    print('done')

def create_all_slots(): 
    reader = csv.DictReader(open(file_name, 'r'))
    all_slots = {}
    for row in reader:
        slots = slots_from_row(row)
        for slot in slots:
            slot_id = get_slot_id(slot)
            if slot_id in all_slots:
                print('ERROR: duplicate slot id', slot_id)
                raise Exception('duplicate slot id')
            all_slots[slot_id] = slot
    return all_slots

def slots_from_row(row):
    slot_start = row['Slot Start']
    day = row['Date']

    new_slots = []
    for i in range(1, max_tas_per_time+1):
        key = f'TA{i}'
        if key not in row:
            print(f'ERROR: key {key} not found in row')
            continue
        ta_name_location = row[key]
        ta_name, location = extract_name_location(ta_name_location)
        if ta_name == '':
            continue
        ta_name = ta_name.strip()
        location = location.strip()
        slots = make_slots(ta_name, location, slot_start, day)
        print(slots)
        new_slots.extend(slots)
    return new_slots

def make_slots(ta_name, location, slot_start, day):
    return make_n_min_slots(ta_name, location, slot_start, day, 15)

def make_n_min_slots(ta_name, location, slot_start, day, n = 15):
    """
    All start times are on the half hour. Valid values of n are 10 or 15.
    If 10, you will make three slots.
    If 15, you will make two slots.
    """

    assert n == 10 or n == 15

    mins_hours, am_pm = slot_start.split(' ')
    hours, mins = mins_hours.split(':')
    email = ta_email_map[ta_name]
    start_mins = int(int(mins) / n)  # 0, 1, 2 for 10 mins; 0, 1 for 15 mins
    
    slots = []
    n_slots = 3 if n == 10 else 2
    for i in range(n_slots):
        current_mins = (start_mins * n + i * n) % 60
        new_hours = int(hours) + (start_mins * n + i * n) // 60  # Account for hour overflow
        formatted_hours = new_hours % 12 if new_hours % 12 != 0 else 12
        formatted_time = f"{formatted_hours}:{current_mins:02d} {am_pm}"
        
        new_slot = {
            'date': day,
            'time': formatted_time,
            'ta': ta_name,
            'location': location,
            'email': email,
        }
        slots.append(new_slot)
    return slots

def get_slot_id(slot):
    hash_input = slot['date'] + slot['time'] + slot['email']
    hash_object = hashlib.sha256(hash_input.encode())
    slot_id = hash_object.hexdigest()
    return slot_id[:16]

def load_ta_emails():
    reader = csv.DictReader(open('../../data/win25/ta_emails.csv', 'r'))
    ta_email_map = {}
    for row in reader:
        ta_email_map[row['Name']] = row['Email']
    return ta_email_map



def extract_name_location(ta_name_location):
    parts = ta_name_location.split('-')
    if len(parts) == 1:
        return parts[0], ''
    return parts[0], parts[1]

if __name__ == '__main__':
    main()
