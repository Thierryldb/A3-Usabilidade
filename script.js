// Gerencia o modo offline e a sincronização do progresso
const AppOfflineManager = {
    init: function () {
        this.updateStatus();
        window.addEventListener('online', () => this.handleConnectionChange(true));
        window.addEventListener('offline', () => this.handleConnectionChange(false));
    },

    updateStatus: function () {
        const isOnline = navigator.onLine;

        if (isOnline) {
            this.syncOfflineProgress();
        }
    },

    handleConnectionChange: function (isOnline) {
        this.updateStatus();
        this.showToast(
            isOnline ? "Você está online novamente!" : "Modo offline ativado. Seu progresso será salvo localmente.",
            isOnline ? "success" : "warning"
        );
    },

    showToast: function (message, type = "success") {
        const alertClass = type === "success" ? "alert-success" : (type === "warning" ? "alert-warning" : "alert-danger");
        const toast = $(`
            <div class="alert ${alertClass} alert-dismissible fade show position-fixed top-0 end-0 m-3 shadow" role="alert" style="z-index: 9999;">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        `);
        $('body').append(toast);
        setTimeout(() => toast.fadeOut(300, function () { $(this).remove(); }), 4000);
    },

    saveClassProgress: function (classId, status) {
        let progress = JSON.parse(localStorage.getItem('A3Web_progress') || '{}');
        progress[classId] = {
            status: status,
            timestamp: new Date().getTime(),
            synced: navigator.onLine
        };
        localStorage.setItem('A3Web_progress', JSON.stringify(progress));

        if (!navigator.onLine) {
            // Se estiver sem rede, guarda na fila para sincronizar depois
            let queue = JSON.parse(localStorage.getItem('A3Web_sync_queue') || '[]');
            if (!queue.includes(classId)) {
                queue.push(classId);
                localStorage.setItem('A3Web_sync_queue', JSON.stringify(queue));
            }
        }
    },

    // Sincroniza o progresso que ficou pendente offline
    syncOfflineProgress: function () {
        let queue = JSON.parse(localStorage.getItem('A3Web_sync_queue') || '[]');
        if (queue.length > 0) {
            console.log("Sincronizando progresso acumulado offline:", queue);
            let progress = JSON.parse(localStorage.getItem('A3Web_progress') || '{}');

            queue.forEach(classId => {
                if (progress[classId]) {
                    progress[classId].synced = true;
                }
            });

            localStorage.setItem('A3Web_progress', JSON.stringify(progress));
            localStorage.removeItem('A3Web_sync_queue');
            this.showToast("Progresso offline sincronizado com sucesso!", "success");
        }
    }
};

// Quizzes de cada aula
const AULA_QUIZZES = {
    "aula_1": {
        disciplina: "Língua Portuguesa",
        titulo: "Interpretação e Compreensão de Texto",
        questoes: [
            {
                id: "q1",
                pergunta: "1. Qual é a principal diferença entre compreensão e interpretação de texto?",
                opcoes: {
                    A: "A compreensão foca na opinião do leitor, enquanto a interpretação foca estritamente no que está escrito.",
                    B: "A compreensão refere-se às informações explícitas no texto, enquanto a interpretação vai além, inferindo conclusões a partir dele.",
                    C: "Ambas são exatamente iguais e não possuem diferenças conceituais.",
                    D: "A compreensão estuda apenas a gramática e a interpretação estuda a história da literatura."
                },
                correta: "B"
            },
            {
                id: "q2",
                pergunta: "2. O que caracteriza uma informação explícita em um texto literário ou jornalístico?",
                opcoes: {
                    A: "Uma ideia que o leitor deduz por conta própria, mesmo sem pistas no texto.",
                    B: "A opinião secreta do autor expressa de forma cifrada.",
                    C: "Um dado expresso claramente e diretamente na superfície textual, sem necessidade de dedução.",
                    D: "O significado das palavras no dicionário de latim."
                },
                correta: "C"
            },
            {
                id: "q3",
                pergunta: "3. Qual é a importância do contexto histórico ou social para a interpretação de uma obra?",
                opcoes: {
                    A: "Permite compreender as motivações, referências e a visão de mundo que influenciaram o autor na escrita.",
                    B: "Nenhuma, pois um bom texto deve ser compreendido de forma isolada do mundo exterior.",
                    C: "Serve apenas para aumentar a quantidade de páginas do material de estudo.",
                    D: "Serve para definir o preço final de venda da apostila social."
                },
                correta: "A"
            },
            {
                id: "q4",
                pergunta: "4. Ao ler a frase: 'O jovem agiu com parcimônia ao dividir os recursos', qual o significado de 'parcimônia' pelo contexto?",
                opcoes: {
                    A: "Excesso, desperdício ou descontrole absoluto.",
                    B: "Violência física ou raiva incontida.",
                    C: "Indiferença total pelas necessidades dos seus colegas.",
                    D: "Moderação, economia, cuidado ou poupança no uso de algo."
                },
                correta: "D"
            },
            {
                id: "q5",
                pergunta: "5. Qual das opções abaixo caracteriza um fato, e não uma opinião?",
                opcoes: {
                    A: "A aula de Língua Portuguesa é a matéria mais interessante de todo o curso.",
                    B: "O coordenador pedagógico do projeto é uma pessoa extremamente simpática.",
                    C: "A cidade do Rio de Janeiro é a capital do estado do Rio de Janeiro.",
                    D: "Estudar à noite é infinitamente melhor do que estudar de manhã."
                },
                correta: "C"
            }
        ]
    },
    "aula_2": {
        disciplina: "Matemática",
        titulo: "Matemática Básica: Frações e Porcentagem",
        questoes: [
            {
                id: "q1",
                pergunta: "1. Se uma apostila de estudos custa R$ 80,00 e o aluno de inclusão social recebe um desconto de 15%, qual o valor final a ser pago pelo material?",
                opcoes: {
                    A: "R$ 75,00",
                    B: "R$ 70,00",
                    C: "R$ 65,00",
                    D: "R$ 68,00"
                },
                correta: "D"
            },
            {
                id: "q2",
                pergunta: "2. Ao somar as frações 1/2 (meio) e 1/4 (um quarto), qual é o resultado correto?",
                opcoes: {
                    A: "2/6 (dois sextos)",
                    B: "3/4 (três quartos)",
                    C: "1/8 (um oitavo)",
                    D: "2/4 (dois quartos)"
                },
                correta: "B"
            },
            {
                id: "q3",
                pergunta: "3. Uma cesta básica de apoio social pesa 24 kg. Se 25% desse peso corresponde a arroz, quantos quilos de arroz há na cesta?",
                opcoes: {
                    A: "4 kg",
                    B: "8 kg",
                    C: "6 kg",
                    D: "5 kg"
                },
                correta: "C"
            },
            {
                id: "q4",
                pergunta: "4. Qual é o valor simplificado da fração 12/18?",
                opcoes: {
                    A: "2/3",
                    B: "3/4",
                    C: "4/6",
                    D: "1/2"
                },
                correta: "A"
            },
            {
                id: "q5",
                pergunta: "5. Se um aluno estuda 3 horas por dia, qual porcentagem do dia completo (24 horas) ele dedica aos estudos?",
                opcoes: {
                    A: "10%",
                    B: "12,5%",
                    C: "15%",
                    D: "20%"
                },
                correta: "B"
            }
        ]
    },
    "aula_3": {
        disciplina: "Produção Textual",
        titulo: "Produção Textual: Estrutura da Redação",
        questoes: [
            {
                id: "q1",
                pergunta: "1. Qual é o principal objetivo de um texto dissertativo-argumentativo?",
                opcoes: {
                    A: "Narrar um conto de fadas literário cheio de aventuras fictícias.",
                    B: "Descrever detalhadamente paisagens naturais e animais selvagens da fauna.",
                    C: "Apresentar e defender um ponto de vista crítico sobre um tema, apoiando-se em argumentos e dados sólidos.",
                    D: "Ensinar o leitor a montar um equipamento eletrônico passo a passo."
                },
                correta: "C"
            },
            {
                id: "q2",
                pergunta: "2. O que caracteriza a coesão textual em uma redação escolar?",
                opcoes: {
                    A: "A ligação harmônica e lógica entre palavras, frases e parágrafos por meio de conectivos e pronomes.",
                    B: "A extensão física do texto escrito, exigindo sempre mais de 50 linhas manuscritas.",
                    C: "O uso obrigatório de palavras extremamente raras para impressionar o corretor.",
                    D: "A ausência completa de pontuação e divisão de parágrafos ao longo do texto."
                },
                correta: "A"
            },
            {
                id: "q3",
                pergunta: "3. Em qual parte de uma redação padrão ENEM deve ser apresentada a Tese (ponto de vista principal)?",
                opcoes: {
                    A: "Apenas no parágrafo final de conclusão, como uma surpresa para o leitor.",
                    B: "Na introdução, para situar o leitor sobre o posicionamento que será defendido no desenvolvimento.",
                    C: "Em nenhuma parte, pois redações escolares não devem conter teses.",
                    D: "Espalhada de forma aleatória nas margens da folha oficial."
                },
                correta: "B"
            },
            {
                id: "q4",
                pergunta: "4. Na proposta de intervenção de uma redação, quais elementos básicos são fundamentais para que ela seja considerada completa?",
                opcoes: {
                    A: "Apenas citar o governo de forma genérica sem propor ações.",
                    B: "Pedir que a população se conscientize, sem detalhar quem fará a ação e como ela será executada.",
                    C: "Inserir ilustrações ou desenhos explicativos no corpo do texto da folha de redação.",
                    D: "Apresentar Agente, Ação, Meio/Modo, Efeito e um Detalhamento de um desses elementos."
                },
                correta: "D"
            },
            {
                id: "q5",
                pergunta: "5. O que constitui a incoerência textual em uma produção escrita?",
                opcoes: {
                    A: "Apresentar ideias contraditórias entre si que destroem a lógica e o sentido do argumento defendido.",
                    B: "Utilizar parágrafos de tamanhos ligeiramente diferentes.",
                    C: "Usar letra cursiva no lugar de letra de forma.",
                    D: "Citar dados estatísticos reais de fontes confiáveis como o IBGE."
                },
                correta: "A"
            }
        ]
    },
    "aula_4": {
        disciplina: "Ciências Biológicas",
        titulo: "Ciências Biológicas: Células e Ecossistemas",
        questoes: [
            {
                id: "q1",
                pergunta: "1. Qual organela biológica é responsável pela respiração celular e produção de energia (ATP) nas células eucarióticas?",
                opcoes: {
                    A: "Mitocôndria",
                    B: "Ribossomo",
                    C: "Complexo de Golgi",
                    D: "Lisossomo"
                },
                correta: "A"
            },
            {
                id: "q2",
                pergunta: "2. No processo biológico da fotossíntese, o que as plantas produzem e liberam na atmosfera na presença de água, gás carbônico e luz?",
                opcoes: {
                    A: "Produzem apenas nitrogênio líquido.",
                    B: "Produzem gás hélio e liberam hidrogênio concentrado.",
                    C: "Produzem metano e liberam monóxido de carbono.",
                    D: "Produzem glicose (energia química) e liberam oxigênio para a atmosfera."
                },
                correta: "D"
            },
            {
                id: "q3",
                pergunta: "3. O que constitui cientificamente um 'Ecossistema' nas Ciências Biológicas?",
                opcoes: {
                    A: "O conjunto formado exclusivamente por espécies animais carnívoras da mesma família.",
                    B: "Uma área desértica do planeta totalmente desprovida de qualquer forma de vida microscópica.",
                    C: "O complexo conjunto de interações entre os fatores vivos (bióticos) e não-vivos (abióticos, como água, solo e luz) de um ambiente.",
                    D: "O estudo laboratorial focado em análise química de amostras de fósseis."
                },
                correta: "C"
            },
            {
                id: "q4",
                pergunta: "4. Qual é a principal importância fisiológica das plaquetas presentes no sangue humano?",
                opcoes: {
                    A: "Transportar moléculas de oxigênio do pulmão para o cérebro.",
                    B: "Atuar na coagulação sanguínea, auxiliando a estancar sangramentos e hemorragias.",
                    C: "Combater antígenos patológicos externos, como vírus e bactérias.",
                    D: "Secretar e regular a insulina no pâncreas."
                },
                correta: "B"
            },
            {
                id: "q5",
                pergunta: "5. Na cadeia alimentar de um ecossistema, qual é o papel dos seres autotróficos (como as plantas e algas)?",
                opcoes: {
                    A: "Consumidores primários que se alimentam de outros animais.",
                    B: "Decompositores finais que reciclam a matéria orgânica morta.",
                    C: "Produtores, pois fabricam seu próprio alimento a partir de energia solar e compostos inorgânicos.",
                    D: "Predadores de topo de cadeia alimentar."
                },
                correta: "C"
            }
        ]
    },

    // ==========================================
    // QUIZZES EXCLUSIVOS DO CURSO DE EXATAS
    // (Exatas + Ciência misturados)
    // ==========================================
    "aula_5": {
        disciplina: "Matemática e Lógica Científica",
        titulo: "Equações do 1º Grau e Raciocínio Lógico Científico",
        questoes: [
            {
                id: "q1",
                pergunta: "1. Um laboratório de ciências precisa preparar 120 mL de uma solução. Se já foram preparados 'x' mL e faltam 45 mL, qual equação representa essa situação?",
                opcoes: {
                    A: "x + 45 = 120",
                    B: "x - 45 = 120",
                    C: "120 + x = 45",
                    D: "45 - x = 120"
                },
                correta: "A"
            },
            {
                id: "q2",
                pergunta: "2. A temperatura de um experimento científico precisa subir de 15°C para 37°C. Se a cada minuto a temperatura sobe 2°C, quantos minutos são necessários?",
                opcoes: {
                    A: "10 minutos",
                    B: "11 minutos",
                    C: "12 minutos",
                    D: "15 minutos"
                },
                correta: "B"
            },
            {
                id: "q3",
                pergunta: "3. Em um estudo ambiental, um biólogo contou 3x + 10 espécies em uma reserva e 5x - 6 espécies em outra. Se as duas reservas possuem a mesma quantidade, qual o valor de x?",
                opcoes: {
                    A: "6",
                    B: "7",
                    C: "8",
                    D: "9"
                },
                correta: "C"
            },
            {
                id: "q4",
                pergunta: "4. O método científico segue uma ordem lógica. Qual é a sequência correta de suas etapas fundamentais?",
                opcoes: {
                    A: "Conclusão → Hipótese → Observação → Experimentação",
                    B: "Observação → Hipótese → Experimentação → Conclusão",
                    C: "Hipótese → Observação → Conclusão → Experimentação",
                    D: "Experimentação → Conclusão → Observação → Hipótese"
                },
                correta: "B"
            },
            {
                id: "q5",
                pergunta: "5. Um pesquisador observou que a cada 2 horas a população de bactérias dobra. Se inicialmente havia 500 bactérias, quantas haverá após 6 horas?",
                opcoes: {
                    A: "1.500",
                    B: "2.000",
                    C: "3.000",
                    D: "4.000"
                },
                correta: "D"
            }
        ]
    },
    "aula_6": {
        disciplina: "Geometria e Ciências Naturais",
        titulo: "Geometria Espacial e Formas na Natureza",
        questoes: [
            {
                id: "q1",
                pergunta: "1. As abelhas constroem favos em formato hexagonal. Quantos lados e qual a soma dos ângulos internos de um hexágono regular?",
                opcoes: {
                    A: "6 lados e soma de 720°",
                    B: "6 lados e soma de 360°",
                    C: "8 lados e soma de 1080°",
                    D: "5 lados e soma de 540°"
                },
                correta: "A"
            },
            {
                id: "q2",
                pergunta: "2. A área de uma folha circular de uma planta aquática (vitória-régia) tem raio de 1 metro. Usando π ≈ 3,14, qual a área aproximada dessa folha?",
                opcoes: {
                    A: "6,28 m²",
                    B: "3,14 m²",
                    C: "1,57 m²",
                    D: "9,42 m²"
                },
                correta: "B"
            },
            {
                id: "q3",
                pergunta: "3. A sequência de Fibonacci (1, 1, 2, 3, 5, 8, 13...) aparece em espirais de conchas e girassóis. Qual o próximo número da sequência após 13?",
                opcoes: {
                    A: "18",
                    B: "20",
                    C: "21",
                    D: "26"
                },
                correta: "C"
            },
            {
                id: "q4",
                pergunta: "4. Um terreno retangular de preservação ambiental mede 80 m de comprimento por 45 m de largura. Qual seu perímetro total para cercamento?",
                opcoes: {
                    A: "125 m",
                    B: "250 m",
                    C: "3.600 m",
                    D: "200 m"
                },
                correta: "B"
            },
            {
                id: "q5",
                pergunta: "5. Os cristais minerais possuem formas geométricas naturais. O cristal de sal (NaCl) tem formato de qual sólido geométrico?",
                opcoes: {
                    A: "Esfera",
                    B: "Pirâmide",
                    C: "Cubo",
                    D: "Cilindro"
                },
                correta: "C"
            }
        ]
    },
    "aula_7": {
        disciplina: "Química e Ciências",
        titulo: "Química Básica: Átomos, Elementos e Reações",
        questoes: [
            {
                id: "q1",
                pergunta: "1. A tabela periódica organiza os elementos químicos. Qual é o símbolo do elemento Oxigênio e seu número atômico?",
                opcoes: {
                    A: "Ox, número atômico 6",
                    B: "O, número atômico 8",
                    C: "O2, número atômico 16",
                    D: "On, número atômico 10"
                },
                correta: "B"
            },
            {
                id: "q2",
                pergunta: "2. A molécula da água é representada por H₂O. O que isso significa em termos de composição atômica?",
                opcoes: {
                    A: "2 átomos de oxigênio e 1 átomo de hidrogênio.",
                    B: "1 átomo de hélio e 2 átomos de oxigênio.",
                    C: "2 átomos de hidrogênio e 1 átomo de oxigênio.",
                    D: "Apenas 2 átomos de hidrogênio sem oxigênio."
                },
                correta: "C"
            },
            {
                id: "q3",
                pergunta: "3. Em uma reação química de combustão, o que acontece quando queimamos gás de cozinha (butano) na presença de oxigênio?",
                opcoes: {
                    A: "Produz apenas vapor de água, sem liberar energia.",
                    B: "Produz gás carbônico (CO₂), vapor de água (H₂O) e libera energia na forma de calor e luz.",
                    C: "Não ocorre reação química porque gás e oxigênio não reagem.",
                    D: "Produz ozônio e nitrogênio apenas."
                },
                correta: "B"
            },
            {
                id: "q4",
                pergunta: "4. O pH é uma escala matemática de 0 a 14 usada na Química. Se o pH de uma substância é 3, ela é considerada:",
                opcoes: {
                    A: "Neutra",
                    B: "Básica (alcalina)",
                    C: "Ácida",
                    D: "Impossível de classificar"
                },
                correta: "C"
            },
            {
                id: "q5",
                pergunta: "5. Quantos elementos a Tabela Periódica moderna possui atualmente e como estão organizados?",
                opcoes: {
                    A: "50 elementos, organizados por cor.",
                    B: "118 elementos, organizados por número atômico crescente em períodos e grupos.",
                    C: "200 elementos, organizados por ordem alfabética do nome.",
                    D: "118 elementos, organizados por peso decrescente apenas."
                },
                correta: "B"
            }
        ]
    },
    "aula_8": {
        disciplina: "Física e Ciências",
        titulo: "Física do Cotidiano: Força, Movimento e Energia",
        questoes: [
            {
                id: "q1",
                pergunta: "1. Segundo a 1ª Lei de Newton (Lei da Inércia), o que acontece com um objeto em repouso se nenhuma força resultante atuar sobre ele?",
                opcoes: {
                    A: "Ele começa a se mover sozinho após um tempo.",
                    B: "Ele permanece em repouso indefinidamente.",
                    C: "Ele desaparece por falta de energia.",
                    D: "Ele acelera na direção da gravidade automaticamente."
                },
                correta: "B"
            },
            {
                id: "q2",
                pergunta: "2. A velocidade média é calculada pela fórmula v = d/t. Se um ciclista percorre 30 km em 2 horas, qual a velocidade média?",
                opcoes: {
                    A: "60 km/h",
                    B: "10 km/h",
                    C: "15 km/h",
                    D: "20 km/h"
                },
                correta: "C"
            },
            {
                id: "q3",
                pergunta: "3. A energia elétrica que consumimos em casa é medida em qual unidade pela conta de luz?",
                opcoes: {
                    A: "Watts (W)",
                    B: "Quilowatt-hora (kWh)",
                    C: "Volts (V)",
                    D: "Ampères (A)"
                },
                correta: "B"
            },
            {
                id: "q4",
                pergunta: "4. Quando empurramos uma caixa pesada no chão e ela não se move, qual força está impedindo o movimento?",
                opcoes: {
                    A: "Força gravitacional do Sol",
                    B: "Força magnética terrestre",
                    C: "Força de atrito estático entre a caixa e o chão",
                    D: "Força centrípeta da rotação da Terra"
                },
                correta: "C"
            },
            {
                id: "q5",
                pergunta: "5. Uma lâmpada de 100 W ficou ligada por 5 horas. Qual foi o consumo de energia elétrica?",
                opcoes: {
                    A: "500 Wh ou 0,5 kWh",
                    B: "20 Wh ou 0,02 kWh",
                    C: "100 Wh ou 0,1 kWh",
                    D: "5.000 Wh ou 5 kWh"
                },
                correta: "A"
            }
        ]
    }
};

// Endpoints simulados no localStorage
const MockAPI = {
    getUsers: function () {
        return JSON.parse(localStorage.getItem('A3Web_users') || '[]');
    },

    saveUsers: function (users) {
        localStorage.setItem('A3Web_users', JSON.stringify(users));
    },

    // Algoritmo do NIS com dígito verificador
    validarNIS: function (nis) {
        nis = nis.replace(/\D/g, '');

        if (nis.length !== 11 || /^(\d)\1{10}$/.test(nis)) {
            return false;
        }

        const pesos = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
        let soma = 0;

        for (let i = 0; i < 10; i++) {
            soma += parseInt(nis.charAt(i)) * pesos[i];
        }

        let resto = soma % 11;
        let digito = 11 - resto;

        if (digito >= 10) {
            digito = 0;
        }

        return parseInt(nis.charAt(10)) === digito;
    },

    CODIGO_ACESSO_PROFESSOR: 'PROF2024',

    // Cadastro de usuários
    register: function (data) {
        const deferred = $.Deferred();

        setTimeout(() => {
            const role = data.role || 'aluno';

            if (role === 'aluno') {
                if (!this.validarNIS(data.nis)) {
                    deferred.reject({
                        status: 403,
                        statusText: "Forbidden",
                        responseJSON: { detail: "NIS inválido. Validação com base de dados do CadÚnico falhou." }
                    });
                    return;
                }
            } else if (role === 'professor') {
                if (!data.codigo_acesso || data.codigo_acesso.toUpperCase() !== this.CODIGO_ACESSO_PROFESSOR) {
                    deferred.reject({
                        status: 403,
                        statusText: "Forbidden",
                        responseJSON: { detail: "Código de acesso institucional inválido. Solicite o código correto à coordenação do projeto." }
                    });
                    return;
                }
            }

            const users = this.getUsers();

            const emailExists = users.some(u => u.email.toLowerCase() === data.email.toLowerCase());
            if (emailExists) {
                deferred.reject({
                    status: 400,
                    statusText: "Bad Request",
                    responseJSON: { detail: "Este endereço de e-mail já está cadastrado." }
                });
                return;
            }

            const newUser = {
                id: 'usr_' + Math.random().toString(36).substr(2, 9),
                nome: data.nome,
                data_nascimento: data.data_nascimento,
                email: data.email,
                senha: btoa(data.senha),
                role: role,
                nis: role === 'aluno' ? data.nis : null,
                data_cadastro: new Date().toISOString()
            };

            users.push(newUser);
            this.saveUsers(users);

            deferred.resolve({
                status: 201,
                message: "Cadastro realizado com sucesso!",
                user: { id: newUser.id, nome: newUser.nome, email: newUser.email, role: newUser.role }
            });

        }, 500);

        return deferred.promise();
    },

    // Login na plataforma
    login: function (data) {
        const deferred = $.Deferred();

        setTimeout(() => {
            const users = this.getUsers();
            const user = users.find(u => u.email.toLowerCase() === data.email.toLowerCase());

            if (!user || user.senha !== btoa(data.senha)) {
                deferred.reject({
                    status: 401,
                    statusText: "Unauthorized",
                    responseJSON: { detail: "E-mail ou senha incorretos." }
                });
                return;
            }

            const role = user.role || 'aluno';
            const token = 'jwt_' + Math.random().toString(36).substr(2, 9) + '.' + btoa(JSON.stringify({ sub: user.email, name: user.nome, role: role }));
            sessionStorage.setItem('A3Web_session', JSON.stringify({
                token: token,
                user: { nome: user.nome, email: user.email, role: role }
            }));

            deferred.resolve({
                status: 200,
                token: token,
                user: { nome: user.nome, email: user.email, role: role }
            });

        }, 400);

        return deferred.promise();
    },

    // Retorna todos os alunos cadastrados
    getAlunos: function () {
        const users = this.getUsers();
        return users.filter(u => (u.role || 'aluno') === 'aluno').map(u => ({
            id: u.id,
            nome: u.nome,
            email: u.email,
            data_cadastro: u.data_cadastro || null
        }));
    },

    // Estatísticas gerais para o painel do professor
    getStats: function () {
        const users = this.getUsers();
        const alunos = users.filter(u => (u.role || 'aluno') === 'aluno');
        const progress = JSON.parse(localStorage.getItem('A3Web_progress') || '{}');
        const quizResults = JSON.parse(localStorage.getItem('A3Web_quiz_results') || '[]');

        let quizCount = quizResults.length;
        let somaNotas = quizResults.reduce((acc, r) => acc + r.nota, 0);
        let mediaNotas = quizCount > 0 ? (somaNotas / quizCount).toFixed(1) : 0;

        return {
            totalAlunos: alunos.length,
            totalProfessores: users.filter(u => u.role === 'professor').length,
            quizRealizados: quizCount,
            mediaNotas: mediaNotas
        };
    },

    // Corrige e dá nota no quiz enviado
    evaluateQuiz: function (respostas, aulaId) {
        const deferred = $.Deferred();

        setTimeout(() => {
            const quiz = AULA_QUIZZES[aulaId];
            if (!quiz) {
                deferred.reject({
                    status: 400,
                    responseJSON: { detail: "Quiz não encontrado para esta aula." }
                });
                return;
            }

            let acertos = 0;
            const total = quiz.questoes.length;

            quiz.questoes.forEach(q => {
                if (respostas[q.id] === q.correta) {
                    acertos++;
                }
            });

            const aproveitamento = Math.round((acertos / total) * 100);
            const aprovado = aproveitamento >= 70;

            deferred.resolve({
                status: 200,
                aprovado: aprovado,
                nota: aproveitamento,
                acertos: acertos,
                total: total,
                mensagem: aprovado
                    ? `Excelente! Você obteve ${aproveitamento}% de aproveitamento (${acertos}/${total}) no quiz de ${quiz.disciplina}!`
                    : `Você obteve ${aproveitamento}% de aproveitamento (${acertos}/${total}) no quiz de ${quiz.disciplina}. O mínimo exigido é 70%. Revise as aulas e tente de novo!`
            });

        }, 600);

        return deferred.promise();
    }
};

// Filtro de curso ativo (linguagens, exatas ou geral)
let CURRENT_COURSE = 'todos';

// Eventos da página e interações
$(document).ready(function () {
    AppOfflineManager.init();
    updateNavbarState();

    // Máscara simples do NIS
    $('#nis-input').on('input', function () {
        let value = $(this).val().replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);
        $(this).val(value);
    });

    // Cadastro de conta
    $('#cadastro-form').on('submit', function (e) {
        e.preventDefault();

        const senha = $('#senha-input').val();
        const confSenha = $('#conf-senha-input').val();

        if (senha !== confSenha) {
            showFormFeedback("cadastro-feedback", "As senhas não coincidem. Verifique por favor.", "danger");
            return;
        }

        const role = $('input[name="perfil"]:checked').val() || 'aluno';

        const formData = {
            nome: $('#nome-input').val(),
            data_nascimento: $('#nasc-input').val(),
            email: $('#email-input').val(),
            senha: senha,
            role: role,
            nis: role === 'aluno' ? $('#nis-input').val() : null,
            codigo_acesso: role === 'professor' ? $('#codigo-acesso-input').val() : null
        };

        const btnSubmit = $(this).find('button[type="submit"]');
        const btnOriginalText = btnSubmit.html();

        btnSubmit.html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Processando...').prop('disabled', true);
        showFormFeedback("cadastro-feedback", "", "clear");

        MockAPI.register(formData)
            .done(function (response) {
                showFormFeedback("cadastro-feedback", "Conta criada com sucesso! Redirecionando para login...", "success");
                setTimeout(() => {
                    window.location.href = "login.html";
                }, 2000);
            })
            .fail(function (xhr) {
                const errorMsg = xhr.responseJSON ? xhr.responseJSON.detail : "Erro desconhecido ao processar cadastro.";
                showFormFeedback("cadastro-feedback", errorMsg, "danger");
            })
            .always(function () {
                btnSubmit.html(btnOriginalText).prop('disabled', false);
            });
    });

    // Login
    $('#login-form').on('submit', function (e) {
        e.preventDefault();

        const formData = {
            email: $('#email-input').val(),
            senha: $('#senha-input').val()
        };

        const btnSubmit = $(this).find('button[type="submit"]');
        const btnOriginalText = btnSubmit.html();

        btnSubmit.html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Entrando...').prop('disabled', true);
        showFormFeedback("login-feedback", "", "clear");

        MockAPI.login(formData)
            .done(function (response) {
                const role = response.user.role || 'aluno';
                const destino = role === 'professor' ? 'admin.html' : 'curso.html';
                const nomeRole = role === 'professor' ? 'Professor' : 'Aluno';
                showFormFeedback("login-feedback", `Login efetuado com sucesso! Redirecionando para o painel do ${nomeRole}...`, "success");
                setTimeout(() => {
                    window.location.href = destino;
                }, 1000);
            })
            .fail(function (xhr) {
                const errorMsg = xhr.responseJSON ? xhr.responseJSON.detail : "Credenciais inválidas.";
                showFormFeedback("login-feedback", errorMsg, "danger");
            })
            .always(function () {
                btnSubmit.html(btnOriginalText).prop('disabled', false);
            });
    });

    // Correção e envio do quiz
    $('#quiz-form').on('submit', function (e) {
        e.preventDefault();

        const activeAulaId = $(this).attr('data-active-aula-id') || 'aula_1';
        const quizData = AULA_QUIZZES[activeAulaId];

        const respostas = {};
        let respondidas = 0;

        quizData.questoes.forEach(q => {
            const selected = $(`input[name="${q.id}"]:checked`).val();
            if (selected) {
                respostas[q.id] = selected;
                respondidas++;
            }
        });

        if (respondidas < quizData.questoes.length) {
            showFormFeedback("quiz-feedback", `Por favor, responda a todas as ${quizData.questoes.length} perguntas antes de enviar.`, "warning");
            return;
        }

        const btnSubmit = $(this).find('button[type="submit"]');
        btnSubmit.html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Corrigindo...').prop('disabled', true);
        showFormFeedback("quiz-feedback", "", "clear");

        MockAPI.evaluateQuiz(respostas, activeAulaId)
            .done(function (response) {
                const session = JSON.parse(sessionStorage.getItem('A3Web_session'));
                const quizResults = JSON.parse(localStorage.getItem('A3Web_quiz_results') || '[]');
                quizResults.push({
                    id: 'qz_' + Math.random().toString(36).substr(2, 9),
                    aluno: session ? session.user.nome : 'Anônimo',
                    email: session ? session.user.email : '',
                    aulaId: activeAulaId,
                    aulaTitulo: quizData.disciplina + ": " + quizData.titulo,
                    nota: response.nota,
                    acertos: response.acertos,
                    total: response.total,
                    aprovado: response.aprovado,
                    data: new Date().toISOString()
                });
                localStorage.setItem('A3Web_quiz_results', JSON.stringify(quizResults));

                if (response.aprovado) {
                    showFormFeedback("quiz-feedback", response.mensagem, "success");
                    AppOfflineManager.saveClassProgress('quiz_' + activeAulaId, 'completed');
                    AppOfflineManager.saveClassProgress(activeAulaId, 'completed');

                    $(`.aula-link[data-aula-id="${activeAulaId}"]`).find('.progress-check').html(`
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="text-success bi bi-check-circle-fill animate__animated animate__bounceIn" viewBox="0 0 16 16">
                            <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
                        </svg>
                    `);

                    updateTotalProgress();
                    verificarConclusaoCurso();
                } else {
                    showFormFeedback("quiz-feedback", response.mensagem, "danger");
                }

                renderQuiz(activeAulaId);
            })
            .always(function () {
                btnSubmit.html('Enviar Minhas Respostas').prop('disabled', false);
                $('html, body').animate({
                    scrollTop: $("#quiz-feedback").offset().top - 100
                }, 500);
            });
    });

    // Troca de aula no player
    $('.aula-link').on('click', function (e) {
        e.preventDefault();
        const aulaId = $(this).data('aula-id');
        const videoSrc = $(this).data('video-src');
        const aulaTitulo = $(this).find('.aula-titulo').text();

        $('#main-video-player').attr('src', videoSrc);
        $('#current-lesson-title').text(aulaTitulo);

        $('.aula-link').removeClass('active');
        $(this).addClass('active');

        const currentProgress = JSON.parse(localStorage.getItem('A3Web_progress') || '{}');
        const jaConcluida = currentProgress[aulaId] && currentProgress[aulaId].status === 'completed';

        if (!jaConcluida) {
            AppOfflineManager.saveClassProgress(aulaId, 'started');
            $(this).find('.progress-check').html(`
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="text-warning bi bi-circle-half animate__animated animate__pulse animate__infinite" viewBox="0 0 16 16">
                    <path d="M8 15A7 7 0 1 0 8 1v14zm0 1A8 8 0 1 1 8 0a8 8 0 0 1 0 16z"/>
                </svg>
            `);
        }

        renderQuiz(aulaId);

        // Marca o vídeo como começado após 5 segundos assistindo
        setTimeout(() => {
            const checkProg = JSON.parse(localStorage.getItem('A3Web_progress') || '{}');
            const aindaNaoConcluida = !checkProg[aulaId] || checkProg[aulaId].status !== 'completed';

            if (aindaNaoConcluida) {
                AppOfflineManager.saveClassProgress(aulaId, 'started');
                $(`.aula-link[data-aula-id="${aulaId}"]`).find('.progress-check').html(`
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="text-warning bi bi-circle-half" viewBox="0 0 16 16">
                        <path d="M8 15A7 7 0 1 0 8 1v14zm0 1A8 8 0 1 1 8 0a8 8 0 0 1 0 16z"/>
                    </svg>
                `);
            }
            updateTotalProgress();
        }, 5000);
    });

    // Desenha as questões do quiz na tela
    function renderQuiz(aulaId) {
        const quiz = AULA_QUIZZES[aulaId];
        if (!quiz) return;

        $('#quiz-header-title').text(`Avaliação de Aproveitamento: ${quiz.disciplina}`);
        $('#quiz-header-description').html(`Responda ao quiz focado em <b>${quiz.titulo}</b>. Para liberação das aulas e aproveitamento do curso, a nota mínima exigida é <b>70% (4 acertos)</b>.`);

        $('#quiz-feedback').addClass('d-none').empty();

        const container = $('#quiz-questions-container');
        container.empty();

        const session = JSON.parse(sessionStorage.getItem('A3Web_session'));
        const emailAluno = session ? session.user.email : '';
        const quizResults = JSON.parse(localStorage.getItem('A3Web_quiz_results') || '[]');

        const passResult = quizResults.find(r => r.email === emailAluno && r.aulaId === aulaId && r.aprovado);

        if (passResult) {
            $('#quiz-feedback').html(`
                <div class="alert alert-success animate__animated animate__fadeIn d-flex align-items-center gap-3 p-3 shadow-sm" role="alert">
                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" class="bi bi-patch-check-fill text-success flex-shrink-0" viewBox="0 0 16 16">
                        <path d="M10.067.87a2.89 2.89 0 0 0-4.134 0l-.622.638-.89-.011a2.89 2.89 0 0 0-2.924 2.924l.01.89-.636.622a2.89 2.89 0 0 0 0 4.134l.637.622-.011.89a2.89 2.89 0 0 0 2.924 2.924l.89-.01.622.636a2.89 2.89 0 0 0 4.134 0l.622-.637.89.011a2.89 2.89 0 0 0 2.924-2.924l-.01-.89.636-.622a2.89 2.89 0 0 0 0-4.134l-.637-.622.011-.89a2.89 2.89 0 0 0-2.924-2.924l-.89.01-.622-.636zm.287 5.984-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7 8.793l2.646-2.647a.5.5 0 0 1 .708.708z"/>
                    </svg>
                    <div>
                        <strong>Parabéns!</strong> Você já foi aprovado neste módulo com <strong>${passResult.nota}% de aproveitamento</strong> (${passResult.acertos}/${passResult.total} acertos).
                        Sinta-se à vontade para refazer o quiz abaixo se desejar testar seus conhecimentos ou obter uma nota maior.
                    </div>
                </div>
            `).removeClass('d-none');
        }

        quiz.questoes.forEach(q => {
            const questionHtml = `
                <div class="mb-4 animate__animated animate__fadeIn">
                    <h5 class="fw-semibold fs-6 text-dark mb-3">${q.pergunta}</h5>
                    <div class="form-check my-2 p-2 rounded hover-bg-light transition-all">
                        <input class="form-check-input ms-1" type="radio" name="${q.id}" id="${q.id}a" value="A" required>
                        <label class="form-check-label ms-2 text-muted" for="${q.id}a">A) ${q.opcoes.A}</label>
                    </div>
                    <div class="form-check my-2 p-2 rounded hover-bg-light transition-all">
                        <input class="form-check-input ms-1" type="radio" name="${q.id}" id="${q.id}b" value="B">
                        <label class="form-check-label ms-2 text-muted" for="${q.id}b">B) ${q.opcoes.B}</label>
                    </div>
                    <div class="form-check my-2 p-2 rounded hover-bg-light transition-all">
                        <input class="form-check-input ms-1" type="radio" name="${q.id}" id="${q.id}c" value="C">
                        <label class="form-check-label ms-2 text-muted" for="${q.id}c">C) ${q.opcoes.C}</label>
                    </div>
                    <div class="form-check my-2 p-2 rounded hover-bg-light transition-all">
                        <input class="form-check-input ms-1" type="radio" name="${q.id}" id="${q.id}d" value="D">
                        <label class="form-check-label ms-2 text-muted" for="${q.id}d">D) ${q.opcoes.D}</label>
                    </div>
                </div>
            `;
            container.append(questionHtml);
        });

        $('#quiz-form').attr('data-active-aula-id', aulaId).removeClass('d-none');
    }

    // Libera certificado se concluiu tudo com aprovação de 70%
    function verificarConclusaoCurso() {
        const session = JSON.parse(sessionStorage.getItem('A3Web_session'));
        if (!session) return;

        const emailAluno = session.user.email;
        const quizResults = JSON.parse(localStorage.getItem('A3Web_quiz_results') || '[]');

        let modulos = ["aula_1", "aula_2", "aula_3", "aula_4", "aula_5", "aula_6", "aula_7", "aula_8"];
        if (CURRENT_COURSE === 'linguagens') {
            modulos = ["aula_1", "aula_3"];
        } else if (CURRENT_COURSE === 'exatas') {
            modulos = ["aula_5", "aula_6", "aula_7", "aula_8"];
        }

        const concluiuTudo = modulos.every(aulaId => {
            return quizResults.some(r => r.email === emailAluno && r.aulaId === aulaId && r.aprovado);
        });

        if (concluiuTudo) {
            $('#certificado-btn-box').removeClass('d-none').addClass('d-flex animate__animated animate__fadeInUp');
            AppOfflineManager.saveClassProgress('modulo_' + CURRENT_COURSE + '_quiz', 'completed');
        } else {
            $('#certificado-btn-box').addClass('d-none');
        }
    }

    // Geração do Certificado
    $('#gerar-certificado-btn').on('click', function () {
        const session = JSON.parse(sessionStorage.getItem('A3Web_session'));
        const nomeAluno = session ? session.user.nome : "Aluno Concluinte";

        let nomeCurso = "Reforço Escolar em Matemática, Língua Portuguesa, Produção Textual e Ciências";
        if (CURRENT_COURSE === 'linguagens') {
            nomeCurso = "Reforço Escolar em Língua Portuguesa e Produção Textual";
        } else if (CURRENT_COURSE === 'exatas') {
            nomeCurso = "Reforço Escolar em Matemática, Geometria, Química e Física";
        }

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html lang="pt-BR">
            <head>
                <meta charset="UTF-8">
                <title>Certificado - ${nomeAluno}</title>
                <!-- Google Fonts -->
                <link href="https://fonts.googleapis.com/css2?family=Alex+Brush&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Montserrat:wght@300;400;500;600;700&display=swap" rel="stylesheet">
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
                <style>
                    * {
                        box-sizing: border-box;
                    }
                    body {
                        font-family: 'Montserrat', sans-serif;
                        background-color: #eef2f7;
                        margin: 0;
                        padding: 20px;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        min-height: 100vh;
                    }
                    .cert-wrapper {
                        position: relative;
                        width: 1000px;
                        height: 700px;
                        background: #ffffff;
                        padding: 40px;
                        box-shadow: 0 20px 50px rgba(11, 37, 69, 0.15);
                        border-radius: 12px;
                        overflow: hidden;
                        display: flex;
                        flex-direction: column;
                        justify-content: space-between;
                        border: 1px solid rgba(197, 160, 89, 0.3);
                    }
                    /* Elementos Decorativos de Fundo */
                    .cert-bg-pattern {
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        background-image: 
                            radial-gradient(circle at 100% 0%, rgba(197, 160, 89, 0.05) 0%, transparent 40%),
                            radial-gradient(circle at 0% 100%, rgba(11, 37, 69, 0.05) 0%, transparent 45%);
                        pointer-events: none;
                        z-index: 1;
                    }
                    /* Moldura Premium */
                    .cert-border-outer {
                        position: absolute;
                        top: 20px;
                        left: 20px;
                        right: 20px;
                        bottom: 20px;
                        border: 2px solid #c5a059;
                        pointer-events: none;
                        z-index: 2;
                    }
                    .cert-border-inner {
                        position: absolute;
                        top: 26px;
                        left: 26px;
                        right: 26px;
                        bottom: 26px;
                        border: 1px solid rgba(11, 37, 69, 0.25);
                        pointer-events: none;
                        z-index: 2;
                    }
                    .corner-decorator {
                        position: absolute;
                        width: 30px;
                        height: 30px;
                        border: 3px solid #0b2545;
                        z-index: 3;
                    }
                    .top-left { top: 15px; left: 15px; border-right: none; border-bottom: none; }
                    .top-right { top: 15px; right: 15px; border-left: none; border-bottom: none; }
                    .bottom-left { bottom: 15px; left: 15px; border-right: none; border-top: none; }
                    .bottom-right { bottom: 15px; right: 15px; border-left: none; border-top: none; }
                    
                    .cert-content {
                        position: relative;
                        z-index: 4;
                        height: 100%;
                        display: flex;
                        flex-direction: column;
                        justify-content: space-between;
                        align-items: center;
                        text-align: center;
                        padding: 30px 40px;
                    }
                    
                    /* Cabeçalho */
                    .cert-header {
                        margin-top: 10px;
                    }
                    .logo-brand {
                        font-size: 1.25rem;
                        font-weight: 700;
                        color: #0b2545;
                        text-transform: uppercase;
                        letter-spacing: 5px;
                        margin-bottom: 5px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 10px;
                    }
                    .logo-icon {
                        width: 24px;
                        height: 24px;
                        stroke: #0b2545;
                    }
                    .institution-subtitle {
                        font-size: 0.75rem;
                        color: #c5a059;
                        font-weight: 600;
                        text-transform: uppercase;
                        letter-spacing: 3px;
                    }
                    
                    /* Título Principal */
                    .cert-title {
                        font-family: 'Cormorant Garamond', serif;
                        font-size: 3rem;
                        font-weight: 600;
                        color: #0b2545;
                        letter-spacing: 2px;
                        margin: 20px 0;
                    }
                    
                    /* Texto de certificação */
                    .cert-recipient-label {
                        font-family: 'Cormorant Garamond', serif;
                        font-size: 1.25rem;
                        font-style: italic;
                        color: #666;
                        margin-bottom: 5px;
                    }
                    
                    .cert-recipient-name {
                        font-family: 'Cormorant Garamond', serif;
                        font-size: 2.7rem;
                        font-weight: 700;
                        color: #0b2545;
                        border-bottom: 2px solid rgba(197, 160, 89, 0.4);
                        padding-bottom: 5px;
                        margin-bottom: 15px;
                        min-width: 350px;
                        display: inline-block;
                    }
                    
                    .cert-text {
                        font-size: 1rem;
                        color: #444;
                        line-height: 1.6;
                        max-width: 700px;
                        margin: 0 auto;
                        font-weight: 300;
                    }
                    .cert-text strong {
                        font-weight: 600;
                        color: #0b2545;
                    }
                    
                    /* Assinaturas & Selo */
                    .cert-footer {
                        width: 100%;
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-end;
                        margin-top: 30px;
                        padding: 0 40px;
                    }
                    
                    .signature-block {
                        width: 220px;
                        text-align: center;
                    }
                    .signature-line {
                        border-top: 1px solid rgba(11, 37, 69, 0.3);
                        padding-top: 8px;
                        font-size: 0.8rem;
                        color: #555;
                        font-weight: 500;
                    }
                    .signature-title {
                        font-size: 0.7rem;
                        color: #888;
                        text-transform: uppercase;
                        letter-spacing: 1px;
                        margin-top: 2px;
                    }
                    .handwritten-sig {
                        font-family: 'Alex Brush', cursive;
                        font-size: 2.2rem;
                        color: #2b4c7e;
                        height: 45px;
                        line-height: 45px;
                        margin-bottom: -5px;
                    }
                    
                    /* Selo de Inclusão Premium */
                    .cert-seal {
                        width: 90px;
                        height: 90px;
                        position: relative;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }
                    .seal-outer {
                        position: absolute;
                        width: 100%;
                        height: 100%;
                        border: 2px dashed #c5a059;
                        border-radius: 50%;
                        animation: rotateSeal 20s linear infinite;
                    }
                    .seal-inner {
                        width: 76px;
                        height: 76px;
                        background: #0b2545;
                        border-radius: 50%;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        color: #c5a059;
                        box-shadow: 0 4px 10px rgba(11, 37, 69, 0.2);
                        border: 1px solid #c5a059;
                    }
                    .seal-text-top {
                        font-size: 0.45rem;
                        font-weight: 700;
                        text-transform: uppercase;
                        letter-spacing: 1px;
                    }
                    .seal-text-bottom {
                        font-size: 0.4rem;
                        font-weight: 500;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        margin-top: 2px;
                        color: #fff;
                    }
                    
                    /* Botão de Ações Flutuante (não sai na impressão) */
                    .action-buttons {
                        position: fixed;
                        bottom: 30px;
                        right: 30px;
                        display: flex;
                        gap: 12px;
                        z-index: 100;
                    }
                    .btn-premium {
                        background: #0b2545;
                        color: #ffffff;
                        font-weight: 600;
                        font-size: 0.85rem;
                        letter-spacing: 1px;
                        text-transform: uppercase;
                        padding: 12px 24px;
                        border-radius: 50px;
                        border: 1px solid #c5a059;
                        box-shadow: 0 5px 15px rgba(11, 37, 69, 0.2);
                        transition: all 0.3s ease;
                        cursor: pointer;
                    }
                    .btn-premium:hover {
                        background: #c5a059;
                        color: #0b2545;
                        transform: translateY(-2px);
                    }
                    
                    @keyframes rotateSeal {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                    
                    /* Regras de Impressão */
                    @media print {
                        body {
                            background-color: #fff !important;
                            padding: 0 !important;
                            margin: 0 !important;
                        }
                        .cert-wrapper {
                            box-shadow: none !important;
                            border: none !important;
                            width: 100% !important;
                            height: 100% !important;
                            position: absolute;
                            top: 0;
                            left: 0;
                            border-radius: 0 !important;
                        }
                        .action-buttons {
                            display: none !important;
                        }
                        @page {
                            size: landscape;
                            margin: 0;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="cert-wrapper">
                    <!-- Fundo decorativo -->
                    <div class="cert-bg-pattern"></div>
                    
                    <!-- Molduras e Detalhes de Canto -->
                    <div class="cert-border-outer"></div>
                    <div class="cert-border-inner"></div>
                    <div class="corner-decorator top-left"></div>
                    <div class="corner-decorator top-right"></div>
                    <div class="corner-decorator bottom-left"></div>
                    <div class="corner-decorator bottom-right"></div>
                    
                    <!-- Conteúdo do Certificado -->
                    <div class="cert-content">
                        <!-- Cabeçalho Institucional -->
                        <div class="cert-header">
                            <div class="logo-brand">
                                <svg class="logo-icon" viewBox="0 0 24 24" fill="none" width="24" height="24">
                                    <path d="M2 10L12 4L22 10L12 16L2 10Z" stroke="#0b2545" stroke-width="2" stroke-linejoin="round" />
                                    <path d="M6 12V16C6 16 8.5 18 12 18C15.5 18 18 16 18 16V12" stroke="#0b2545" stroke-width="2" stroke-linecap="round" />
                                </svg>
                                educação sem fronteiras
                            </div>
                            <div class="institution-subtitle">Reforço Escolar e Inclusão Social</div>
                        </div>
                        
                        <!-- Título -->
                        <div>
                            <h1 class="cert-title">CERTIFICADO DE CONCLUSÃO</h1>
                            <div class="cert-recipient-label">Certificamos com honra e reconhecimento que</div>
                            <div class="cert-recipient-name">${nomeAluno}</div>
                        </div>
                        
                        <!-- Texto Descritivo -->
                        <div>
                            <p class="cert-text">
                                concluiu com excelente aproveitamento técnico e pedagógico, obtendo rendimento superior a <strong>70%</strong> nas avaliações do módulo de <strong>${nomeCurso}</strong>, realizado por meio de nossa plataforma de aprendizagem integrada e inclusiva.
                            </p>
                        </div>
                        
                        <!-- Rodapé com Assinaturas e Selo -->
                        <div class="cert-footer">
                            <!-- Assinatura Coordenação -->
                            <div class="signature-block">
                                <div class="handwritten-sig">E. F. Santos</div>
                                <div class="signature-line">Prof. Dr. Eduardo F. Santos</div>
                                <div class="signature-title">Direção Acadêmica</div>
                            </div>
                            
<!-- Selo de Inclusão -->
                            <div class="cert-seal">
                                <div class="seal-outer"></div>
                                <div class="seal-inner">
                                    <div class="seal-text-top">APROVADO</div>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c5a059" stroke-width="2" style="margin: 2px 0;">
                                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke-linecap="round" stroke-linejoin="round"/>
                                        <path d="M22 4L12 14.01l-3-3" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                    <div class="seal-text-bottom">VALIDADO</div>
                                </div>
                            </div>
                            
                            <!-- Assinatura Voluntário -->
                            <div class="signature-block">
                                <div class="handwritten-sig">A. Oliveira</div>
                                <div class="signature-line">Coordenação de Tutoria</div>
                                <div class="signature-title">Data: ${new Date().toLocaleDateString('pt-BR')}</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Botões de Ação na Tela -->
                <div class="action-buttons">
                    <button class="btn-premium" onclick="window.print()">Imprimir / Salvar PDF</button>
                    <button class="btn-premium" style="background:#555;" onclick="window.close()">Fechar</button>
                </div>
            </body>
            </html>
        `);
        printWindow.document.close();
    });

    // Feedbacks visuais dos formulários
    function showFormFeedback(containerId, message, type) {
        const container = $(`#${containerId}`);
        if (container.length === 0) return;

        if (type === "clear") {
            container.empty().addClass('d-none');
            return;
        }

        const alertClass = type === "success" ? "alert-success" : (type === "warning" ? "alert-warning" : "alert-danger");
        container.html(`
            <div class="alert ${alertClass} animate__animated animate__fadeIn" role="alert">
                ${message}
            </div>
        `).removeClass('d-none');
    }

    // Atualiza a barra de progresso geral
    function updateTotalProgress() {
        const progress = JSON.parse(localStorage.getItem('A3Web_progress') || '{}');

        let aulasValidas = ['aula_1', 'aula_2', 'aula_3', 'aula_4', 'aula_5', 'aula_6', 'aula_7', 'aula_8'];
        if (CURRENT_COURSE === 'linguagens') {
            aulasValidas = ['aula_1', 'aula_3'];
        } else if (CURRENT_COURSE === 'exatas') {
            aulasValidas = ['aula_5', 'aula_6', 'aula_7', 'aula_8'];
        }

        const totalAulas = aulasValidas.length;
        let concluidas = 0;

        aulasValidas.forEach(key => {
            if (progress[key] && progress[key].status === 'completed') {
                concluidas++;
            }
        });

        const percent = Math.min((concluidas / totalAulas) * 100, 100);
        $('#course-progress-bar').css('width', percent + '%').text(`${Math.round(percent)}%`);
    }

    // Controla o menu conforme o login
    function updateNavbarState() {
        const session = JSON.parse(sessionStorage.getItem('A3Web_session'));
        const navbarActions = $('.navbar .actions');

        if (session) {
            const role = session.user.role || 'aluno';
            const isProfessor = role === 'professor';
            const badgeClass = isProfessor ? 'bg-warning text-dark' : 'bg-success';
            const badgeText = isProfessor ? '📚 Professor' : '🎓 Aluno';

            let navHtml = `
                <span class="badge ${badgeClass} rounded-pill px-3 py-2 me-2 d-none d-lg-inline">${badgeText}</span>
                <span class="me-2 d-none d-lg-inline text-white opacity-90">Olá, <b>${session.user.nome.split(' ')[0]}</b></span>
            `;

            if (isProfessor) {
                navHtml += `<a href="admin.html" class="btn btn-warning btn-sm me-2 text-dark fw-bold">Painel ADM</a>`;
            }

            navHtml += `
                <a href="curso.html" class="btn btn-outline-light btn-sm me-2">Aulas</a>
                <button id="logout-btn" class="btn btn-light btn-sm text-primary">Sair</button>
            `;

            navbarActions.html(navHtml);

            $('#logout-btn').on('click', function () {
                sessionStorage.removeItem('A3Web_session');
                window.location.href = "index.html";
            });
        }
    }

    // Inicialização da página de curso
    if (window.location.pathname.endsWith('curso.html')) {
        const session = JSON.parse(sessionStorage.getItem('A3Web_session'));
        if (!session) {
            window.location.href = "login.html";
            return;
        }

        const urlParams = new URLSearchParams(window.location.search);
        const cursoParam = urlParams.get('curso');

        let initialQuiz = 'aula_1';

        if (cursoParam === 'linguagens') {
            CURRENT_COURSE = 'linguagens';

            $(`.aula-link[data-aula-id="aula_2"]`).addClass('d-none');
            $(`.aula-link[data-aula-id="aula_4"]`).addClass('d-none');
            $(`.aula-link[data-aula-id="aula_5"]`).addClass('d-none');
            $(`.aula-link[data-aula-id="aula_6"]`).addClass('d-none');
            $(`.aula-link[data-aula-id="aula_7"]`).addClass('d-none');
            $(`.aula-link[data-aula-id="aula_8"]`).addClass('d-none');

            $(`.aula-link`).removeClass('active');
            $(`.aula-link[data-aula-id="aula_1"]`).addClass('active');

            $('#current-lesson-title').text('Interpretação e Compreensão de Texto');
            $('#main-video-player').attr('src', 'https://www.youtube-nocookie.com/embed/1d_6J443mZg');
            $('.card-body .badge').text('Língua Portuguesa e Redação');

            $('#download-materials').html(`
                <a href="#" class="btn btn-outline-primary btn-sm rounded-pill px-3 py-2" onclick="alert('Apostila de Língua Portuguesa e Redação salva!')">
                    PDF: Apostila de Língua Portuguesa e Redação (2.4 MB)
                </a>
                <a href="#" class="btn btn-outline-primary btn-sm rounded-pill px-3 py-2" onclick="alert('Resumos de Produção Textual salvos!')">
                    PDF: Resumos de Produção Textual e Gramática (1.5 MB)
                </a>
            `);
            initialQuiz = 'aula_1';

        } else if (cursoParam === 'exatas') {
            CURRENT_COURSE = 'exatas';

            $(`.aula-link[data-aula-id="aula_1"]`).addClass('d-none');
            $(`.aula-link[data-aula-id="aula_2"]`).addClass('d-none');
            $(`.aula-link[data-aula-id="aula_3"]`).addClass('d-none');
            $(`.aula-link[data-aula-id="aula_4"]`).addClass('d-none');

            $(`.aula-link`).removeClass('active');
            $(`.aula-link[data-aula-id="aula_5"]`).addClass('active');

            $('#current-lesson-title').text('Equações do 1º Grau e Raciocínio Lógico Científico');
            $('#main-video-player').attr('src', 'https://www.youtube-nocookie.com/embed/R9U0X8ZgB-c');
            $('.card-body .badge').text('Ciências Exatas e Naturais');

            $('#download-materials').html(`
                <a href="#" class="btn btn-outline-primary btn-sm rounded-pill px-3 py-2" onclick="alert('Apostila de Matemática e Lógica salva!')">
                    PDF: Apostila de Matemática e Lógica Científica (2.1 MB)
                </a>
                <a href="#" class="btn btn-outline-primary btn-sm rounded-pill px-3 py-2" onclick="alert('Resumos de Química e Física salvos!')">
                    PDF: Resumos de Química, Física e Geometria (2.8 MB)
                </a>
            `);
            initialQuiz = 'aula_5';

        } else {
            CURRENT_COURSE = 'todos';
            initialQuiz = 'aula_1';
        }

        const progress = JSON.parse(localStorage.getItem('A3Web_progress') || '{}');
        for (let key in progress) {
            if (progress[key].status === 'completed') {
                $(`.aula-link[data-aula-id="${key}"]`).find('.progress-check').html(`
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="text-success bi bi-check-circle-fill" viewBox="0 0 16 16">
                        <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
                    </svg>
                `);
            } else if (progress[key].status === 'started') {
                $(`.aula-link[data-aula-id="${key}"]`).find('.progress-check').html(`
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="text-warning bi bi-circle-half" viewBox="0 0 16 16">
                        <path d="M8 15A7 7 0 1 0 8 1v14zm0 1A8 8 0 1 1 8 0a8 8 0 0 1 0 16z"/>
                    </svg>
                `);
            }
        }
        updateTotalProgress();
        renderQuiz(initialQuiz);
        verificarConclusaoCurso();
    }

    // Bloqueia acesso admin para alunos
    if (window.location.pathname.endsWith('admin.html')) {
        const session = JSON.parse(sessionStorage.getItem('A3Web_session'));
        if (!session) {
            window.location.href = "login.html";
            return;
        }
        if ((session.user.role || 'aluno') !== 'professor') {
            window.location.href = "curso.html";
            return;
        }
        initAdminPanel();
    }

    // Toggle visual do seletor e inputs do cadastro
    $('input[name="perfil"]').on('change', function () {
        $('.perfil-option').removeClass('active');
        $(this).closest('.perfil-option').addClass('active');

        const role = $(this).val();
        if (role === 'aluno') {
            $('#campo-nis').slideDown(300);
            $('#campo-codigo-acesso').slideUp(300);
            $('#nis-input').prop('required', true);
            $('#codigo-acesso-input').prop('required', false);
            $('.form-box h2').text('Cadastro de Aluno');
            $('.form-box .descricao').text('Nossa plataforma valida seu NIS para assegurar sua vaga prioritária no programa de inclusão social.');
        } else {
            $('#campo-nis').slideUp(300);
            $('#campo-codigo-acesso').slideDown(300);
            $('#nis-input').prop('required', false);
            $('#codigo-acesso-input').prop('required', true);
            $('.form-box h2').text('Cadastro de Professor Voluntário');
            $('.form-box .descricao').text('Insira o código de acesso institucional fornecido pela coordenação do projeto para validar seu cadastro como educador.');
        }
    });
});

// Ação de scroll suave
function explorar() {
    $('html, body').animate({
        scrollTop: $("#cursos").offset().top - 80
    }, 800);
}

// Inicializa painel do professor
function initAdminPanel() {
    const stats = MockAPI.getStats();
    const alunos = MockAPI.getAlunos();
    const quizResults = JSON.parse(localStorage.getItem('A3Web_quiz_results') || '[]');

    $('#stat-total-alunos').text(stats.totalAlunos);
    $('#stat-total-professores').text(stats.totalProfessores);
    $('#stat-quiz-realizados').text(stats.quizRealizados);
    $('#stat-media-notas').text(stats.mediaNotas + '%');

    const tbody = $('#tabela-alunos tbody');
    tbody.empty();

    if (alunos.length === 0) {
        tbody.append(`
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="mb-2 bi bi-people" viewBox="0 0 16 16">
                        <path d="M15 14s1 0 1-1-1-4-5-4-5 3-5 4 1 1 1 1h8Zm-7.978-1A.261.261 0 0 1 7 12.996c.001-.264.167-1.03.76-1.72C8.312 10.629 9.282 10 11 10c1.717 0 2.687.63 3.24 1.276.593.69.758 1.457.76 1.72l-.008.002a.274.274 0 0 1-.014.002H7.022ZM11 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM6.936 9.28a5.88 5.88 0 0 0-1.23-.247A7.35 7.35 0 0 0 5 9c-4 0-5 3-5 4 0 .667.333 1 1 1h4.216A2.238 2.238 0 0 1 5 13c0-.779.357-1.85 1.165-2.72.174-.188.36-.368.556-.538l.215-.232ZM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                    </svg>
                    <br>Nenhum aluno cadastrado ainda.
                </td>
            </tr>
        `);
    } else {
        alunos.forEach((aluno, index) => {
            const alunoQuizzes = quizResults.filter(r => r.email === aluno.email);

            const disciplinas = [
                { id: "aula_1", sigla: "PORT", nome: "Português" },
                { id: "aula_2", sigla: "MAT", nome: "Matemática" },
                { id: "aula_3", sigla: "RED", nome: "Redação" },
                { id: "aula_4", sigla: "BIO", nome: "Biologia" },
                { id: "aula_5", sigla: "EQL", nome: "Equações e Lógica" },
                { id: "aula_6", sigla: "GEO", nome: "Geometria" },
                { id: "aula_7", sigla: "QUI", nome: "Química" },
                { id: "aula_8", sigla: "FIS", nome: "Física" }
            ];

            let badgesHtml = '<div class="d-flex flex-wrap gap-1">';
            let concluidosCount = 0;

            disciplinas.forEach(d => {
                const tentativas = alunoQuizzes.filter(r => r.aulaId === d.id);
                const melhorTentativa = tentativas.length > 0
                    ? tentativas.reduce((prev, current) => (prev.nota > current.nota) ? prev : current)
                    : null;

                if (melhorTentativa) {
                    const statusCor = melhorTentativa.aprovado ? "success" : "danger";
                    badgesHtml += `
                        <span class="badge bg-${statusCor} text-white shadow-sm" style="font-size: 0.75rem; font-weight: 500;" title="${d.nome}: ${melhorTentativa.nota}% de aproveitamento">
                            ${d.sigla}: ${melhorTentativa.nota}%
                        </span>`;
                    if (melhorTentativa.aprovado) concluidosCount++;
                } else {
                    badgesHtml += `
                        <span class="badge bg-secondary text-white opacity-50" style="font-size: 0.75rem; font-weight: 400;" title="${d.nome}: Pendente">
                            ${d.sigla}: —
                        </span>`;
                }
            });
            badgesHtml += '</div>';

            const totalDisciplinas = disciplinas.length;
            let statusBadge = '';
            if (concluidosCount === totalDisciplinas) {
                statusBadge = '<span class="badge bg-success rounded-pill px-3 py-1 fw-semibold"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" class="me-1 bi bi-patch-check-fill" viewBox="0 0 16 16"><path d="M10.067.87a2.89 2.89 0 0 0-4.134 0l-.622.638-.89-.011a2.89 2.89 0 0 0-2.924 2.924l.01.89-.636.622a2.89 2.89 0 0 0 0 4.134l.637.622-.011.89a2.89 2.89 0 0 0 2.924 2.924l.89-.01.622.636a2.89 2.89 0 0 0 4.134 0l.622-.637.89.011a2.89 2.89 0 0 0 2.924-2.924l-.01-.89.636-.622a2.89 2.89 0 0 0 0-4.134l-.637-.622.011-.89a2.89 2.89 0 0 0-2.924-2.924l-.89.01-.622-.636zm.287 5.984-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7 8.793l2.646-2.647a.5.5 0 0 1 .708.708z"/></svg>Concluído</span>';
            } else if (concluidosCount > 0) {
                statusBadge = `<span class="badge bg-warning text-dark rounded-pill px-3 py-1 fw-semibold">Em Progresso (${concluidosCount}/${totalDisciplinas})</span>`;
            } else {
                statusBadge = '<span class="badge bg-secondary rounded-pill px-3 py-1 fw-semibold">Pendente</span>';
            }

            const dataCad = aluno.data_cadastro
                ? new Date(aluno.data_cadastro).toLocaleDateString('pt-BR')
                : '—';

            tbody.append(`
                <tr>
                    <td class="fw-semibold">${aluno.nome}</td>
                    <td class="text-muted" style="font-size: 0.9rem;">${aluno.email}</td>
                    <td>${dataCad}</td>
                    <td>${badgesHtml}</td>
                    <td>${statusBadge}</td>
                </tr >
            `);
        });
    }

