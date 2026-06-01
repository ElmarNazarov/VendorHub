from apps.accounts.models import User


class UserSelector:
    @staticmethod
    def get_by_email(email: str):
        return User.objects.filter(email__iexact=email).first()

    @staticmethod
    def get_by_id(user_id):
        return User.objects.filter(pk=user_id).first()
