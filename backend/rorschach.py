import httpx
from typing import List, Dict
from models import TestResponse, UserProfile

OLLAMA_API_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3.2:3b"  # Better for psychological analysis than granite-code

# Descrição das 10 pranchas do Teste de Rorschach
RORSCHACH_CARDS = {
    1: "Prancha I - Mancha simétrica preta no centro com detalhes laterais",
    2: "Prancha II - Mancha com áreas pretas e vermelhas, simétrica",
    3: "Prancha III - Mancha preta com detalhes vermelhos, figuras humanoides",
    4: "Prancha IV - Mancha escura grande, impressão de figura imponente",
    5: "Prancha V - Mancha preta simétrica, semelhante a uma borboleta ou morcego",
    6: "Prancha VI - Mancha alongada com textura diferenciada",
    7: "Prancha VII - Mancha clara com espaços brancos, figuras femininas",
    8: "Prancha VIII - Primeira prancha colorida, com rosa, laranja e cinza",
    9: "Prancha IX - Mancha com cores variadas (verde, rosa, laranja)",
    10: "Prancha X - Mancha multicolorida, a mais complexa"
}


async def generate_ollama_response(prompt: str) -> str:
    """
    Gera uma resposta usando a API Ollama com o modelo Granite
    """
    try:
        async with httpx.AsyncClient(timeout=300.0) as client:  # Increased to 5 minutes
            print(f"[INFO] Enviando prompt para Ollama (modelo: {MODEL_NAME})...")
            response = await client.post(
                OLLAMA_API_URL,
                json={
                    "model": MODEL_NAME,
                    "prompt": prompt,
                    "stream": False
                }
            )
            response.raise_for_status()
            result = response.json()
            print(f"[INFO] Resposta recebida do Ollama")
            return result.get("response", "")
    except httpx.TimeoutException as e:
        print(f"Erro: Timeout ao chamar Ollama API: {e}")
        return f"Erro na análise: Timeout - A análise está demorando muito. Tente novamente."
    except httpx.HTTPStatusError as e:
        print(f"Erro HTTP ao chamar Ollama API: {e.response.status_code} - {e.response.text}")
        return f"Erro na análise: HTTP {e.response.status_code}"
    except Exception as e:
        print(f"Erro ao chamar Ollama API: {type(e).__name__} - {str(e)}")
        return f"Erro na análise: {type(e).__name__} - {str(e)}"


def create_analysis_prompt(
    responses: List[TestResponse],
    profile: UserProfile
) -> str:
    """
    Cria o prompt para análise do teste de Rorschach
    """
    prompt = f"""Você é um psicólogo especialista em interpretação do Teste de Rorschach.

INFORMAÇÕES DO PACIENTE:
- Nome: {profile.name}
- Idade: {profile.age} anos
- Gênero: {profile.gender}
- Nível educacional: {profile.education_level}
- Ocupação: {profile.occupation or 'Não informado'}
- Histórico de terapia: {'Sim' if profile.previous_therapy else 'Não'}

RESPOSTAS AO TESTE DE RORSCHACH:
"""

    for i, resp in enumerate(responses, 1):
        card_desc = RORSCHACH_CARDS.get(resp.card_number, f"Prancha {resp.card_number}")
        prompt += f"\n═══════════════════════════════════════════════════════\n"
        prompt += f"RESPOSTA #{i} - {card_desc}\n"
        prompt += f"═══════════════════════════════════════════════════════\n"
        prompt += f"O que o paciente viu: {resp.response_text}\n"
        prompt += f"Tempo de resposta: {resp.response_time} segundos\n"

    prompt += """
INSTRUÇÕES PARA ANÁLISE:
1. Analise as respostas considerando os aspectos clássicos do teste de Rorschach:
   - Localização (onde viu)
   - Determinantes (forma, cor, movimento, textura)
   - Conteúdo (humano, animal, natureza, objetos)
   - Frequência (respostas comuns vs incomuns)

2. Considere o perfil do paciente na interpretação

3. Forneça uma análise estruturada em formato JSON com as seguintes seções:
   - "analysis": Análise detalhada das respostas (2-3 parágrafos)
   - "insights": Principais insights psicológicos identificados (4-5 pontos)
   - "recommendations": Recomendações gerais (3-4 sugestões)

IMPORTANTE: Mantenha um tom profissional, empático e educativo. Este é um teste auxiliar e não substitui avaliação profissional completa.

Responda APENAS com o JSON, sem texto adicional:
"""

    return prompt


async def analyze_test_results(
    responses: List[TestResponse],
    profile: UserProfile
) -> Dict[str, str]:
    """
    Analisa os resultados do teste usando Ollama/Granite
    """
    prompt = create_analysis_prompt(responses, profile)

    try:
        response_text = await generate_ollama_response(prompt)

        # Tenta parsear como JSON
        import json
        try:
            # Remove possíveis caracteres extras antes/depois do JSON
            json_start = response_text.find('{')
            json_end = response_text.rfind('}') + 1
            if json_start != -1 and json_end > json_start:
                json_text = response_text[json_start:json_end]
                result = json.loads(json_text)
            else:
                raise ValueError("JSON não encontrado na resposta")
        except:
            # Se falhar, cria uma estrutura padrão
            result = {
                "analysis": response_text[:500] if len(response_text) > 500 else response_text,
                "insights": "Análise em processamento. Consulte a análise completa.",
                "recommendations": "Consulte um profissional de psicologia para avaliação detalhada."
            }

        return {
            "analysis": str(result.get("analysis", "")),
            "insights": str(result.get("insights", "")),
            "recommendations": str(result.get("recommendations", ""))
        }

    except Exception as e:
        return {
            "analysis": f"Erro durante a análise: {str(e)}",
            "insights": "Não foi possível gerar insights no momento.",
            "recommendations": "Por favor, tente novamente ou consulte um profissional."
        }


def get_card_prompt(card_number: int, profile: UserProfile) -> str:
    """
    Gera um prompt personalizado para cada prancha do teste
    """
    card_desc = RORSCHACH_CARDS.get(card_number, f"Prancha {card_number}")

    prompt = f"""Considerando que estamos aplicando o Teste de Rorschach para {profile.name}, {profile.age} anos,
com nível educacional {profile.education_level}, esta é a {card_desc}.

Gere uma breve orientação (máximo 2 frases) para ajudar o usuário a interpretar esta prancha,
sem influenciar diretamente a resposta. Seja acolhedor e neutro.
"""

    return prompt
