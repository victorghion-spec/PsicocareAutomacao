*** Settings ***
Documentation     Testes da tela de Login
Library           SeleniumLibrary
Suite Setup       Abrir Navegador
Suite Teardown    Fechar Navegador

*** Variables ***
${URL}            http://localhost:3000/login
${BROWSER}        Chrome
${EMAIL_VALIDO}   teste@email.com
${SENHA_VALIDA}   senha123

*** Test Cases ***
TC001 - Deve renderizar a tela de login corretamente
    [Documentation]    Verifica se todos os elementos da tela estão visíveis
    [Tags]    smoke    ui
    
    Acessar Página De Login
    Page Should Contain Element    css=input[placeholder="Email"]
    Page Should Contain Element    css=input[placeholder="Senha"]
    Page Should Contain Element    xpath=//button[text()="Entrar"]

TC002 - Deve permitir digitar email e senha
    [Documentation]    Verifica se é possível digitar nos campos
    [Tags]    functional
    
    Acessar Página De Login
    Input Text    css=input[placeholder="Email"]    ${EMAIL_VALIDO}
    Input Text    css=input[placeholder="Senha"]    ${SENHA_VALIDA}
    
    ${email_value}=    Get Value    css=input[placeholder="Email"]
    ${senha_value}=    Get Value    css=input[placeholder="Senha"]
    
    Should Be Equal    ${email_value}    ${EMAIL_VALIDO}
    Should Be Equal    ${senha_value}    ${SENHA_VALIDA}

TC003 - Deve fazer login com credenciais válidas
    [Documentation]    Testa o fluxo completo de login com sucesso
    [Tags]    critical    functional
    
    Acessar Página De Login
    Preencher Formulário De Login    ${EMAIL_VALIDO}    ${SENHA_VALIDA}
    Clicar No Botão Entrar
    
    # Aguarda redirecionamento ou mensagem de sucesso
    Wait Until Page Contains    sucesso    timeout=5s

TC004 - Deve exibir erro com credenciais inválidas
    [Documentation]    Verifica tratamento de erro de login
    [Tags]    negative    functional
    
    Acessar Página De Login
    Preencher Formulário De Login    email@invalido.com    senhaErrada
    Clicar No Botão Entrar
    
    # Verifica se aparece mensagem de erro
    Wait Until Page Contains    erro    timeout=5s

TC005 - Deve validar campos vazios
    [Documentation]    Testa validação de campos obrigatórios
    [Tags]    validation
    
    Acessar Página De Login
    Clicar No Botão Entrar
    
    # Verifica se aparece mensagem de validação
    Wait Until Page Contains    Preencha todos os campos    timeout=5s

*** Keywords ***
Abrir Navegador
    Open Browser    about:blank    ${BROWSER}
    Maximize Browser Window

Fechar Navegador
    Close Browser

Acessar Página De Login
    Go To    ${URL}
    Wait Until Page Contains Element    css=input[placeholder="Email"]

Preencher Formulário De Login
    [Arguments]    ${email}    ${senha}
    Input Text    css=input[placeholder="Email"]    ${email}
    Input Text    css=input[placeholder="Senha"]    ${senha}

Clicar No Botão Entrar
    Click Button    xpath=//button[text()="Entrar"]