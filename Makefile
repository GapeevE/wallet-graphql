.DEFAULT_GOAL := up
.PHONY: up down docker.up docker.down

up: docker.up
down: docker.down

# Recreate services in dependency order, preserving the PostgreSQL volume.
docker.up:
	docker compose up --build --force-recreate $(if $(filter yes,$(background)),-d)
ifeq ($(background),yes)
ifeq ($(log),yes)
	docker compose logs -f
endif
endif

docker.down:
	docker compose down
