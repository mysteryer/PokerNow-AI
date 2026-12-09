import { DebugMode } from "../utils/error-handling-utils.ts"

export interface AIConfig {
    provider: string,
    model_name: string,
    playstyle: string,
    /** OpenAI-compatible API base URL (e.g. a New API gateway). Empty/omitted means the official endpoint. */
    base_url?: string
}

export interface BotConfig {
    debug_mode: DebugMode,
    query_retries: number,
    /** When true, AI only shows suggestion in top-right; user clicks actions manually. */
    assistant_mode: boolean,
    /** Optional PokerNow game ID; when empty the bot prompts for one at startup. */
    game_id?: string
}

export interface WebDriverConfig {
    default_timeout: number,
    headless_flag: boolean,
    /** Connect to an already-running Chrome instead of launching a new one. */
    use_existing_browser: boolean,
    /** Chrome remote debugging port (--remote-debugging-port). */
    debugging_port: number
}