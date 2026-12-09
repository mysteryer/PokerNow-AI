import OpenAI from "openai";
import { ChatCompletionMessageParam } from "openai/resources/chat/completions.mjs";
import { AIMessage, AIResponse, AIService, BotAction } from "../../interfaces/ai-client-interfaces.ts";
import { getPromptFromPlaystyle, parseResponse} from "../../helpers/ai-query-helper.ts";

export class OpenAIService extends AIService {
    private agent!: OpenAI;
    private base_url?: string;

    constructor(api_key: string, model: string, playstyle: string, base_url?: string) {
        super(api_key, model, playstyle);
        this.base_url = base_url;
    }

    init(): void {
        // A custom base URL points the OpenAI SDK at an OpenAI-compatible gateway (e.g. New API).
        this.agent = new OpenAI({
            apiKey: this.getAPIKey(),
            ...(this.base_url ? { baseURL: this.base_url } : {})
        });
    }
    
    //takes an already created query and passes it into chatGPT if it is the first action,
    //otherwise attaches it to previous queries and feeds the entire conversation into chatGPT
    async query(input: string, prev_messages: AIMessage[]): Promise<AIResponse> {
        if (prev_messages.length > 0) {
            if (input !== prev_messages[prev_messages.length - 1].text_content) {
                prev_messages.push({text_content: input, metadata: {"role": "user"}});
            }
        } else {
            try {
                const playstyle_prompt = getPromptFromPlaystyle(this.getPlaystyle());
                prev_messages = [
                    {text_content: playstyle_prompt, metadata: {"role": "system"}},
                    {text_content: input, metadata: {"role": "user"}}
                ];
            } catch (err) {
                console.log(err);
                prev_messages = [
                    {text_content: input, metadata: {"role": "user"}}
                ];
            }
        }
    
        console.log("prev_messages:", prev_messages);
        const processed_messages = this.processMessages(prev_messages);
        const completion = await this.agent.chat.completions.create({
            messages: processed_messages,
            model: this.getModelName()
        });

        const choice = completion.choices[0];
        const response = choice.message;
        const text_content = response.content;

        let bot_action: BotAction = {
            action_str: "",
            bet_size_in_BBs: 0
        };;

        if (response && text_content) {
            bot_action = parseResponse(text_content);
        }

        return {
            bot_action: bot_action,
            prev_messages: prev_messages,
            curr_message: {
                text_content: text_content!,
                metadata: {
                    "role": response.role
                }
            }
        }
    }

    processMessages(messages: AIMessage[]): ChatCompletionMessageParam[] {
        const output: ChatCompletionMessageParam[] = [];
        for (const message of messages) {
            output.push({
                role: message.metadata.role,
                content: message.text_content
            })
        }
        return output;
    }
}