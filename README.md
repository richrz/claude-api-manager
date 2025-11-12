# Claude API Manager (cam)

A CLI tool to easily switch between multiple Claude API configurations.

## Features

-   Switch between different API providers (Kimi, GLM, Minimax, Claude) with a single command.
-   Configure API keys for each provider.
-   Test the connection to the API provider.
-   View the current configuration.

## Installation

1.  Clone this repository:
    ```bash
    git clone https://github.com/your-username/cam.git
    ```
2.  Navigate to the `cam` directory:
    ```bash
    cd cam
    ```
3.  Run the installation script:
    ```bash
    bash install.sh
    ```

## Usage

### Interactive Mode

To enter interactive mode, run `cam` with no arguments:

```bash
cam
```

### Commands

-   `cam switch <provider>`: Switch to a different API provider.
    -   `<provider>` can be `kimi`, `glm`, `minimax`, or `claude`.
-   `cam test`: Test the connection to the current API provider.
-   `cam status`: View the current configuration.
-   `cam list-providers`: List all available providers.

## Configuration

The configuration is stored in `~/.claude/settings.json`. You can edit this file manually to add or update API keys.
