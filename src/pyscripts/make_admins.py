from firebase_admin import auth
import firebase_utils as util

import sys

def make_admin(uid):
    # hook up to the database
    db = util.setup_db()

    # person should already have made an account before this
    #user = auth.get_user_by_email(email) 
    #print(user, user.uid)
    user_doc_ref = db.document(f'users/{uid}')
    user_doc_ref.set({
        'role':'admin'
    },merge=True)


if __name__ == '__main__':
    assert len(sys.argv) > 1, "Expecting email of person to make admin as input arg"
    make_admin(sys.argv[1])