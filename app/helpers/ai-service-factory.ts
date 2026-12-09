import { AIService } from "../interfaces/ai-client-interfaces.ts";
import { GoogleAIService } from "../services/ai/googleai-service.ts";
import { OpenAIService } from "../services/ai/openai-service.ts";

interface OpenAICompatibleProvider {
    /** Default API base URL; ai-config.json "base_url" (or OPENAI_BASE_URL) overrides it. */
    base_url: string;
    /** Environment variables checked in order for the API key. */
    env_keys: string[];
    /** Recommended model names, shown by printSupportedModels. */
    models: string[];
    /** When true any model name is accepted (model names on these platforms change frequently). */
    allow_any_model: boolean;
}

// Every provider below speaks the OpenAI chat-completions protocol, so they all
// reuse OpenAIService with a provider-specific base URL.
const openai_compatible_providers: Map<string, OpenAICompatibleProvider> = new Map<string, OpenAICompatibleProvider>([
    ["OpenAI", {
        base_url: "",
        env_keys: ["OPENAI_API_KEY"],
        models: ["gpt-3.5-turbo", "gpt-4-turbo", "gpt-4o", "gpt-4o-mini"],
        allow_any_model: false
    }],
    ["NewAPI", {
        base_url: "",
        env_keys: ["NEWAPI_API_KEY", "OPENAI_API_KEY"],
        models: [],
        allow_any_model: true
    }],
    // --- Chinese LLM platforms ---
    ["DeepSeek", {
        base_url: "https://api.deepseek.com/v1",
        env_keys: ["DEEPSEEK_API_KEY"],
        models: ["deepseek-chat", "deepseek-reasoner"],
        allow_any_model: true
    }],
    ["Qwen", {
        base_url: "https://dashscope.aliyuncs.com/compatible-mode/v1",
        env_keys: ["DASHSCOPE_API_KEY", "QWEN_API_KEY"],
        models: ["qwen-max", "qwen-plus", "qwen-turbo", "qwen2.5-72b-instruct"],
        allow_any_model: true
    }],
    ["Zhipu", {
        base_url: "https://open.bigmodel.cn/api/paas/v4",
        env_keys: ["ZHIPU_API_KEY", "GLM_API_KEY"],
        models: ["glm-4-plus", "glm-4-air", "glm-4-flash"],
        allow_any_model: true
    }],
    ["Moonshot", {
        base_url: "https://api.moonshot.cn/v1",
        env_keys: ["MOONSHOT_API_KEY"],
        models: ["moonshot-v1-8k", "moonshot-v1-32k", "moonshot-v1-128k"],
        allow_any_model: true
    }],
    ["Doubao", {
        base_url: "https://ark.cn-beijing.volces.com/api/v3",
        env_keys: ["ARK_API_KEY", "DOUBAO_API_KEY"],
        models: ["doubao-pro-32k", "doubao-pro-128k", "doubao-lite-32k"],
        allow_any_model: true
    }],
    ["Hunyuan", {
        base_url: "https://api.hunyuan.cloud.tencent.com/v1",
        env_keys: ["HUNYUAN_API_KEY"],
        models: ["hunyuan-pro", "hunyuan-turbo", "hunyuan-standard"],
        allow_any_model: true
    }],
    ["Baichuan", {
        base_url: "https://api.baichuan-ai.com/v1",
        env_keys: ["BAICHUAN_API_KEY"],
        models: ["Baichuan4", "Baichuan3-Turbo"],
        allow_any_model: true
    }],
    ["Spark", {
        base_url: "https://spark-api-open.xf-yun.com/v1",
        env_keys: ["SPARK_API_KEY"],
        models: ["4.0Ultra", "generalv3.5", "lite"],
        allow_any_model: true
    }],
    ["MiniMax", {
        base_url: "https://api.minimax.chat/v1",
        env_keys: ["MINIMAX_API_KEY"],
        models: ["MiniMax-Text-01", "abab6.5s-chat"],
        allow_any_model: true
    }],
    ["SiliconFlow", {
        base_url: "https://api.siliconflow.cn/v1",
        env_keys: ["SILICONFLOW_API_KEY"],
        models: ["deepseek-ai/DeepSeek-V3", "Qwen/Qwen2.5-72B-Instruct"],
        allow_any_model: true
    }],
    ["StepFun", {
        base_url: "https://api.stepfun.com/v1",
        env_keys: ["STEPFUN_API_KEY"],
        models: ["step-2-16k", "step-1-8k", "step-1-flash"],
        allow_any_model: true
    }]
]);

export class AIServiceFactory {
    private google_models: string[];

    constructor(){
        this.google_models = ["gemini-1.5-flash", "gemini-1.0-pro", "gemini-1.5-pro"];
    }

    createAIService(provider: string, model_name: string, playstyle: string = "neutral", base_url?: string): AIService {
        if (!model_name) {
            throw new Error("AI model name cannot be empty.");
        }

        const provider_config = openai_compatible_providers.get(provider);
        if (provider_config) {
            if (!provider_config.allow_any_model && !provider_config.models.includes(model_name)) {
                throw new Error(`Model ${model_name} is not supported for ${provider}, please check the list of supported models.`);
            }
            const api_key = this.resolveAPIKey(provider, provider_config.env_keys);
            const resolved_base_url = base_url || provider_config.base_url || process.env.OPENAI_BASE_URL;
            return new OpenAIService(api_key, model_name, playstyle, resolved_base_url || undefined);
        }

        if (provider === "Google") {
            if (!this.google_models.includes(model_name)) {
                throw new Error(`Model ${model_name} is not supported for Google, please check the list of supported models.`);
            }
            const googleai_auth_key = process.env.GOOGLEAI_API_KEY;
            if (!googleai_auth_key) {
                throw new Error("Invalid Google auth key. Set GOOGLEAI_API_KEY.");
            }
            return new GoogleAIService(googleai_auth_key, model_name, playstyle);
        }

        throw new Error("AI provider or model not supported, please check the list of supported models.");
    }

    private resolveAPIKey(provider: string, env_keys: string[]): string {
        for (const env_key of env_keys) {
            const value = process.env[env_key]?.trim();
            if (value) {
                return value;
            }
        }
        throw new Error(`Invalid ${provider} auth key. Set one of: ${env_keys.join(", ")}.`);
    }

    printSupportedModels(): void {
        console.log("Supported models:")
        for (const [provider, provider_config] of openai_compatible_providers) {
            let out = provider.concat(": ");
            if (provider_config.models.length === 0) {
                out = out.concat("(any model name)");
            } else {
                out = out.concat(provider_config.models.join(", "));
                if (provider_config.allow_any_model) {
                    out = out.concat(" (any model name)");
                }
            }
            console.log(out);
        }
        console.log("Google: ".concat(this.google_models.join(", ")));
    }
}
