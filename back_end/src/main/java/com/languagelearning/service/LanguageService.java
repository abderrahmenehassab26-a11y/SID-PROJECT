package com.languagelearning.service;

import com.languagelearning.model.Language;
import com.languagelearning.repository.LanguageRepository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class LanguageService {

    @Inject
    private LanguageRepository languageRepository;

    public List<Language> getAllLanguages() throws SQLException {
        return languageRepository.findAll();
    }

    public Optional<Language> getLanguageById(Integer id) throws SQLException {
        return languageRepository.findById(id);
    }

    public Language createLanguage(Language language) throws SQLException {
        return languageRepository.save(language);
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

