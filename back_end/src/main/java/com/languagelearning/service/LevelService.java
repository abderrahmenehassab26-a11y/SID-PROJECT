package com.languagelearning.service;

import com.languagelearning.model.Level;
import com.languagelearning.repository.LevelRepository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.sql.SQLException;
import java.util.List;

@ApplicationScoped
public class LevelService {

    @Inject
    private LevelRepository levelRepository;

    public List<Level> getLevelsByLanguageId(Integer languageId) throws SQLException {
        return levelRepository.findByLanguageId(languageId);
    }
}