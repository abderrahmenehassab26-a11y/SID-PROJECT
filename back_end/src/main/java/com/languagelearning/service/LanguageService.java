package com.languagelearning.service;

import com.languagelearning.model.Language;
import com.languagelearning.repository.LanguageRepository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

import com.languagelearning.repository.LevelRepository;
import java.sql.Connection;


@ApplicationScoped
public class LanguageService {

    @Inject
    private LanguageRepository languageRepository;

    @Inject
    private LevelRepository levelRepository;

    @Inject
    private DatabaseConnectionService connectionService;

    public List<Language> getAllLanguages() throws SQLException {
        return languageRepository.findAll();
    }

    public Optional<Language> getLanguageById(Integer id) throws SQLException {
        return languageRepository.findById(id);
    }

    public Language createLanguage(Language language) throws SQLException {

        try (Connection connection = connectionService.getConnection()) {

            try {
                connection.setAutoCommit(false);

                // 1. Create the language
                Language savedLanguage = languageRepository.save(language, connection);

                // 2. Create its six default levels
                levelRepository.createDefaultLevels(savedLanguage.getId(), connection);

                // 3. Commit the transaction
                connection.commit();

                return savedLanguage;

            } catch (SQLException e) {

                try {
                    connection.rollback();
                } catch (SQLException rollbackException) {
                    e.addSuppressed(rollbackException);
                }

                throw e;
            }
        }
    }

    public boolean updateLanguage(Language language) throws SQLException {
    return languageRepository.update(language);
}

public boolean deactivateLanguage(Integer id) throws SQLException {
    return languageRepository.deactivate(id);
}

public List<Language> getActiveLanguages() throws SQLException {
    return languageRepository.findActiveLanguages();
}

}

