.PHONY: up down build logs migrate makemigrations createsuperuser seed test lint format backend-shell frontend-shell

COMPOSE = docker compose

up:
	$(COMPOSE) up -d

down:
	$(COMPOSE) down

build:
	$(COMPOSE) build

logs:
	$(COMPOSE) logs -f

migrate:
	$(COMPOSE) exec backend python manage.py migrate

makemigrations:
	$(COMPOSE) exec backend python manage.py makemigrations

createsuperuser:
	$(COMPOSE) exec backend python manage.py createsuperuser

seed:
	@echo "Seed data will be available in Milestone 8. Run: make migrate && make createsuperuser"

test:
	$(COMPOSE) exec -e DJANGO_SETTINGS_MODULE=config.settings.test backend pytest

lint:
	$(COMPOSE) exec backend ruff check .

format:
	$(COMPOSE) exec backend ruff format .

backend-shell:
	$(COMPOSE) exec backend bash

frontend-shell:
	$(COMPOSE) exec frontend sh
