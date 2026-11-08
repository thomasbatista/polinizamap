// src/test/java/dev/thomas/polinizamap/ExclusaoComAvistamentosTest.java
package dev.thomas.polinizamap;

import dev.thomas.polinizamap.entity.Especie;
import dev.thomas.polinizamap.entity.Regiao;
import dev.thomas.polinizamap.enums.StatusConservacao;
import dev.thomas.polinizamap.repository.EspecieRepository;
import dev.thomas.polinizamap.repository.RegiaoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class ExclusaoComAvistamentosTest extends BaseIntegrationTest {

    @Autowired
    private EspecieRepository especieRepository;

    @Autowired
    private RegiaoRepository regiaoRepository;

    private Long especieId;
    private Long regiaoId;

    @BeforeEach
    void setupDados() {
        Especie especie = especieRepository.save(Especie.builder()
                .nomePopular("Abelha Jataí")
                .nomeCientifico("Tetragonisca angustula")
                .statusConservacao(StatusConservacao.POUCO_PREOCUPANTE)
                .build());
        especieId = especie.getId();

        Regiao regiao = regiaoRepository.save(Regiao.builder()
                .nome("Centro")
                .cidade("São Paulo")
                .estado("SP")
                .build());
        regiaoId = regiao.getId();
    }

    private void registrarAvistamento() throws Exception {
        mockMvc.perform(post("/avistamentos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + tokenCidadao)
                        .content("""
                                {
                                    "especieId": %d,
                                    "regiaoId": %d,
                                    "latitude": -23.5505,
                                    "longitude": -46.6333,
                                    "dataHora": "2026-06-01T10:00:00"
                                }
                                """.formatted(especieId, regiaoId)))
                .andExpect(status().isCreated());
    }

    @Test
    void adminDeveExcluirEspecieSemAvistamentos() throws Exception {
        mockMvc.perform(delete("/especies/" + especieId)
                        .header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().isNoContent());
    }

    @Test
    void naoDeveExcluirEspecieComAvistamentos() throws Exception {
        registrarAvistamento();

        mockMvc.perform(delete("/especies/" + especieId)
                        .header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().is4xxClientError());

        // a espécie continua existindo
        mockMvc.perform(get("/especies/" + especieId)
                        .header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().isOk());
    }

    @Test
    void adminDeveExcluirRegiaoSemAvistamentos() throws Exception {
        mockMvc.perform(delete("/regioes/" + regiaoId)
                        .header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().isNoContent());
    }

    @Test
    void naoDeveExcluirRegiaoComAvistamentos() throws Exception {
        registrarAvistamento();

        mockMvc.perform(delete("/regioes/" + regiaoId)
                        .header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().is4xxClientError());

        // a região continua existindo
        mockMvc.perform(get("/regioes/" + regiaoId)
                        .header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().isOk());
    }

    @Test
    void cidadaoNaoDeveExcluirEspecie() throws Exception {
        mockMvc.perform(delete("/especies/" + especieId)
                        .header("Authorization", "Bearer " + tokenCidadao))
                .andExpect(status().isForbidden());
    }

    @Test
    void pesquisadorNaoDeveExcluirRegiao() throws Exception {
        mockMvc.perform(delete("/regioes/" + regiaoId)
                        .header("Authorization", "Bearer " + tokenPesquisador))
                .andExpect(status().isForbidden());
    }
}