import os

USE_EMULATOR = True

if USE_EMULATOR:
    os.environ["FIRESTORE_EMULATOR_HOST"] = "127.0.0.1:8080"
    os.environ["GOOGLE_CLOUD_PROJECT"] = "pep-standalone"

# ^ must come first
import firebase_admin
from firebase_admin import firestore
from firebase_admin import credentials

def setup_db():
    print('connecting to db...')
    if not firebase_admin._apps:
        if USE_EMULATOR:
            print("Firestore emulator:", os.getenv("FIRESTORE_EMULATOR_HOST"))
            assert os.getenv("FIRESTORE_EMULATOR_HOST")

            cred = credentials.ApplicationDefault()
            firebase_admin.initialize_app(credential=cred)

    db = firestore.client()
    # Test write
    db.collection("pep").document("test").set({"hello": "world"})

    return db


# =============


import csv
import json


def load_student_ids_from_server(db, qtr_id):
    students_list = db.document(f'class/{qtr_id}').get().get('students')
    all_ids = []
    for student in students_list:
        all_ids.append(student['id'])
    return all_ids

def load_student_ids(qtr_id):
    all_emails = []
    reader = csv.DictReader(open(f'../../data/{qtr_id}/students/names_and_ids.csv'))
    for row in reader:
        if "SIS Login ID" not in row:
            if row['Name'] != '':
                name = row['Name']
                name = name.split(',')
                if len(name) > 1:
                    name = name[1] + ' ' + name[0]
                else:
                    name = name[0]
                all_emails.append(row['Email'])
        else:
            # the csv is from canvas
            if row["SIS Login ID"] != '' and \
                    row["Student"] != 'Student, Test':
                suid = row["SIS Login ID"]
                all_emails.append(f'{suid}@stanford.edu')
    print(f'{len(all_emails)} emails')
    return all_emails


def load_student_ids_from_server(db, qtr_id):
    all_emails = set(load_student_emails_from_server(db,qtr_id))
    page = auth.list_users()
    db_map = {}
    while page:
        for user in page.users:
            email = user.email
            user_id = user.uid
            if email in all_emails:
                db_map[user_id] = email
        page = page.get_next_page()
    return db_map

def load_student_ids(qtr_id):
    all_emails = set([])
    for entry in load_student_emails(qtr_id):
        all_emails.add(entry[1])
    page = auth.list_users()
    db_map = {}
    while page:
        for user in page.users:
            email = user.email
            user_id = user.uid
            if email in all_emails:
                db_map[user_id] = email
        page = page.get_next_page()
    return db_map

def load_student_axess_data(qtr_id):
    all_data = {}
    reader = csv.DictReader(open(f'../../data/{qtr_id}/students/ps.csv'))
    next(reader)
    for row in reader:
        if row['Name'] != '':
            name = row['Name']
            email = row['Email']
            name = name.split(',')
            if len(name) > 1:
                name = name[1] + ' ' + name[0]
            else:
                name = name[0]
            entry = {
                'name':name
            }
            all_data[email] = entry
    return all_data


def load_question_list(qtr_id, pset_id):
    pset_data = json.load(open(f'../../data/{qtr_id}/{pset_id}/metaData.json'))
    return pset_data['questions']

def load_pset_data(qtr_id, pset_id):
    pset_data = json.load(open(f'../../data/{qtr_id}/{pset_id}/metaData.json'))
    question_list = pset_data['questions']
    pset_data['question_data'] = {}
    for q_id in question_list:
        q_data = json.load(open(f'../../data/{qtr_id}/{pset_id}/questions/{q_id}/metaData.json'))
        pset_data['question_data'][q_id] = q_data
    return pset_data

def load_pset_data_from_db(db, qtr_id):
    # /class/spr22/public/classData
    pset_data = {}
    pset_list = db.document(f'class/{qtr_id}/public/classData').get().get('psets')
    for pset_info in pset_list:
        pset_id = pset_info['psetId']
        #/psets/spr22/pset3/public
        curr_pset_data = db.document(f'psets/{qtr_id}/{pset_id}/public').get().to_dict()
        pset_data[pset_id] = curr_pset_data
    return pset_data

def check_is_correct(question_meta_data, answer):
    answer_json = question_meta_data['answer']
    type = answer_json['type']
    if 'numeric' in type:
        answer = float(answer)
        return answer >= answer_json['answerMin'] and answer <= answer_json['answerMax']
    if type == 'string':
        return answer_json['answer'] == answer
    return False



def get_user_by_email(email):
    try:
        return auth.get_user_by_email(email) 
    except:
        return None
    
def get_email_for_user_id(user_id):
    return auth.get_user(user_id).email

def get_data_root():
    return f'../../data/{constants.qtr_id}/'
