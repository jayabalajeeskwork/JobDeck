CREATE DATABASE jobdeck_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

pip uninstall django -y

pip install "Django>=5.2,<5.3"
pip freeze > requirements.txt

asgiref==3.14.0
bcrypt==5.1.0
Django==5.2.20
django-cors-headers==4.9.0
djangorestframework==3.18.3
djangorestframework_simplejwt==5.5.1
PyJWT==2.15.1
PyMySQL==1.2.4
python-dotenv==1.2.4
sqlparse==0.6.1
tzdata==2026.6

python manage.py shell

from accounts.models import User
from getpass import getpass

username = "admin"

admin_user = User.objects.filter(username=username).first()

if admin_user:
    print("Admin account already exists.")

else:
    password = getpass("Enter a new admin password: ")
    confirm_password = getpass("Confirm admin password: ")

    if password != confirm_password:
        print("Passwords do not match.")

    elif not password:
        print("Password cannot be empty.")

    else:
        admin_user = User.objects.create_user(
            username=admin,
            password=tharunsk4,
            full_name="JD Admin",
            email="work.jayabalajeesk@gmail.com",
            phone="8072771329",
            role="admin",
            is_active=True,
            is_staff=False,
            is_superuser=False,
            verification_status="verified"
        )

        print("JobDeck admin account created successfully.")

line by lne
from accounts.models import User
User.objects.filter(username="admin").exists()
User.objects.create_user(username="admin", password="tharunsk4", full_name="JD Admin", email="work.jayabalajeesk@gmail.com", phone="8072771329", role="admin", is_active=True, is_staff=False, is_superuser=False, verification_status="verified")

admin_user = User.objects.get(username="admin")

