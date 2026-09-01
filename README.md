# Medium Clone API

A REST API for a Medium-style publishing application. It provides JWT
authentication, article publishing and discovery, favorites, user profiles,
follows, and tags. The API is built with NestJS and TypeORM and uses PostgreSQL
for persistence.

## Features

- Register and authenticate users with JWTs
- Retrieve and update the authenticated user
- Create, read, update, and delete articles
- List articles with pagination and tag, author, or favorited-user filters
- Read a personalized feed from followed authors
- Favorite and unfavorite articles
- View profiles and follow or unfollow authors
- Retrieve available tags
- Versioned API routes under `/api`

Comments are not currently implemented.

## Technology

- Node.js and TypeScript
- NestJS
- PostgreSQL and TypeORM
- JWT authentication
- Docker Compose
- Vitest

## Getting started

### Requirements

- Docker Engine with the Docker Compose plugin
- Git

### Configure the environment

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` before starting:

- Set `UID` and `GID` to your host user and group IDs where needed.
- Replace `JWT_SECRET` with a long, random value.
- Set a private database password and use the same credentials for the
  `POSTGRES_*` and `DATABASE_*` settings.
- Keep `DATABASE_HOST=db` when using the supplied Compose configuration.

Never commit `.env` or use the example secret in a deployed environment.

### Start the application

```bash
docker compose up --build -d
docker compose exec app npm run build
docker compose exec app npm run migrate
docker compose exec app npm run db:seed
```

The API is available at `http://localhost:3000`; the PostgreSQL data is stored
in a Docker volume. Verify the API with:

```bash
curl http://localhost:3000/api/articles
```

The seed command is intended for a fresh development database. It inserts
sample records and should not be rerun against an already seeded database.

To follow application logs:

```bash
docker compose logs -f app
```

To stop the services without deleting the database volume:

```bash
docker compose down
```

## Configuration

The main settings are read from `.env`:

| Variable                                                                                | Purpose                                                         |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `APP_PORT`                                                                              | Host port mapped to the API container (default example: `3000`) |
| `POSTGRES_VERSION`                                                                      | PostgreSQL Docker image tag                                     |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`                                     | Credentials used to initialize PostgreSQL                       |
| `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USER`, `DATABASE_PASSWORD` | TypeORM connection settings                                     |
| `JWT_SECRET`                                                                            | Secret used to sign and verify authentication tokens            |
| `ALGORITHM`                                                                             | JWT signing algorithm (example: `HS256`)                        |
| `TTL`                                                                                   | JWT lifetime (example: `1d`)                                    |
| `NODE_ENV`                                                                              | Runtime environment; query logging is disabled in production    |
| `UID`, `GID`                                                                            | User and group IDs used by the Compose app container            |

The backend permits browser requests from `http://localhost:4200` by default.
If your frontend uses another origin, update the CORS configuration in
`src/main.ts`.

## API overview

All API routes start with `/api`. Protected routes require this header:

```http
Authorization: Token <jwt>
```

### Users

| Method | Route              | Authentication |
| ------ | ------------------ | -------------- |
| `POST` | `/api/users`       | No             |
| `POST` | `/api/users/login` | No             |
| `GET`  | `/api/user`        | Yes            |
| `PUT`  | `/api/user`        | Yes            |

Registration and login accept a `user` object containing the relevant account
fields. Successful responses return the user and a JWT.

### Articles

| Method   | Route                          | Authentication |
| -------- | ------------------------------ | -------------- |
| `GET`    | `/api/articles`                | No             |
| `GET`    | `/api/articles/feed`           | Yes            |
| `POST`   | `/api/articles`                | Yes            |
| `GET`    | `/api/articles/:slug`          | No             |
| `PUT`    | `/api/articles/:slug`          | Yes            |
| `DELETE` | `/api/articles/:slug`          | Yes            |
| `POST`   | `/api/articles/:slug/favorite` | Yes            |
| `DELETE` | `/api/articles/:slug/favorite` | Yes            |

Article lists support `limit`, `offset`, `tag`, `author`, and `favorited` query
parameters. Create and update requests wrap the article fields in an `article`
object.

### Profiles and tags

| Method   | Route                            | Authentication |
| -------- | -------------------------------- | -------------- |
| `GET`    | `/api/profiles/:username`        | No             |
| `POST`   | `/api/profiles/:username/follow` | Yes            |
| `DELETE` | `/api/profiles/:username/follow` | Yes            |
| `GET`    | `/api/tags`                      | No             |

Responses follow the RealWorld-style resource wrappers, such as `user`,
`article`, `articles`, `profile`, and `tags`.

## Development commands

These commands can be run in the app container with `docker compose exec app`,
or locally after configuring a reachable PostgreSQL instance:

```bash
npm run start:dev # Watch mode
npm run build      # Production build
npm run start:prod # Run the production build
npm run lint       # Lint source and tests
npm run format     # Format source and tests
npm test           # Unit tests
npm run test:e2e   # End-to-end tests
npm run test:cov   # Unit test coverage
```

For a local Node.js process connecting to PostgreSQL on the host, set
`DATABASE_HOST=localhost` in `.env` and ensure the database is running.

## Project layout

```text
src/
  config/          Environment and database configuration
  db/              TypeORM data sources, migrations, and seed
  module/
    article/       Article endpoints, persistence, and DTOs
    profile/       Profile and follow endpoints
    tag/           Tag endpoint
    user/          Registration, login, JWT middleware, and user endpoints
  shared/          Shared request types and validation
```

## License

No license has been selected for this repository yet. Making the repository
public does not itself grant permission to reuse the code; add a license if you
want to grant reuse rights.
