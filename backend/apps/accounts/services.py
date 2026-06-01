from apps.accounts.models import User


class UserService:
    @staticmethod
    def register(*, email: str, password: str, first_name: str = "", last_name: str = ""):
        return User.objects.create_user(
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
        )
