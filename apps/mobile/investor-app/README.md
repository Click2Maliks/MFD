# ABC FinServe Investor App (Mobile)

Flutter application for ABC FinServe investors.

## Prerequisites

- Flutter SDK 3.x (`flutter --version`)
- Dart 3.x (bundled with Flutter)

## Getting Started

```bash
flutter pub get
flutter run
```

The `android/` and `ios/` platform folders are placeholders in this
skeleton. Generate them locally (commit them once the native configuration
is finalised):

```bash
flutter create . --platforms android,ios --org com.abcfinserve --project-name investor_app
```

## Architecture

```
lib/
├── core/          # configuration, networking, security, routing, storage, theme
├── features/      # one folder per feature (authentication, portfolio, sip, ...)
├── shared/        # cross-feature widgets and helpers
├── app.dart       # root widget and app-level configuration
└── main.dart      # entry point
```

Feature folders follow a layered structure: `data/`, `domain/`, `presentation/`
as each feature grows.

## Feature Modules

`authentication`, `onboarding`, `dashboard`, `mutual_funds`, `portfolio`,
`transactions`, `sip`, `goals`, `notifications`, `profile`

## Testing

- Unit and widget tests live in `test/`.
- End-to-end flows live in `integration_test/`.

```bash
flutter test
flutter test integration_test
```
