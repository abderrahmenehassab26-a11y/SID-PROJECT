package com.languagelearning.repository;

import java.util.Optional;

import com.languagelearning.model.Language;
import com.languagelearning.service.DatabaseConnectionService;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

@ApplicationScoped
public class LanguageRepository {

    @Inject
    private DatabaseConnectionService connectionService;

    public List<Language> findAll() throws SQLException {

        List<Language> languages = new ArrayList<>();

        String sql = "SELECT id, name, code, is_active, created_at FROM languages";

        try (
                Connection connection = connectionService.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql);
                ResultSet resultSet = statement.executeQuery()) {

            while (resultSet.next()) {

                Language language = new Language();

                language.setId(resultSet.getInt("id"));
                language.setName(resultSet.getString("name"));
                language.setCode(resultSet.getString("code"));
                language.setActive(resultSet.getBoolean("is_active"));

                Timestamp timestamp = resultSet.getTimestamp("created_at");

                if (timestamp != null) {
                    language.setCreatedAt(timestamp.toLocalDateTime());
                }

                languages.add(language);
            }
        }

        return languages;
    }

    public Optional<Language> findById(Integer id) throws SQLException {

    String sql = "SELECT id, name, code, is_active, created_at FROM languages WHERE id = ?";

    try (
        Connection connection = connectionService.getConnection();
        PreparedStatement statement = connection.prepareStatement(sql)
    ) {

        statement.setInt(1, id);

        try (ResultSet resultSet = statement.executeQuery()) {

            if (resultSet.next()) {

                Language language = new Language();

                language.setId(resultSet.getInt("id"));
                language.setName(resultSet.getString("name"));
                language.setCode(resultSet.getString("code"));
                language.setActive(resultSet.getBoolean("is_active"));

                Timestamp timestamp = resultSet.getTimestamp("created_at");

                if (timestamp != null) {
                    language.setCreatedAt(timestamp.toLocalDateTime());
                }

                return Optional.of(language);
            }
        }
    }

    return Optional.empty();
}

public Language save(Language language, Connection connection) throws SQLException {

    String sql = "INSERT INTO languages (name, code, is_active) VALUES (?, ?, ?)";

    try (PreparedStatement statement = connection.prepareStatement(
            sql,
            java.sql.Statement.RETURN_GENERATED_KEYS)) {

        statement.setString(1, language.getName());
        statement.setString(2, language.getCode());
        statement.setBoolean(3, language.isActive());

        statement.executeUpdate();

        try (ResultSet generatedKeys = statement.getGeneratedKeys()) {

            if (generatedKeys.next()) {
                language.setId(generatedKeys.getInt(1));
            } else {
                throw new SQLException("Creating language failed, no ID obtained.");
            }
        }
    }

    return language;
}

public boolean update(Language language) throws SQLException {

    String sql = "UPDATE languages SET name = ?, code = ?, is_active = ? WHERE id = ?";

    try (
        Connection connection = connectionService.getConnection();
        PreparedStatement statement = connection.prepareStatement(sql)
    ) {

        statement.setString(1, language.getName());
        statement.setString(2, language.getCode());
        statement.setBoolean(3, language.isActive());
        statement.setInt(4, language.getId());

        int rowsAffected = statement.executeUpdate();

        return rowsAffected > 0;
    }
}

public boolean deactivate(Integer id) throws SQLException {

    String sql = "UPDATE languages SET is_active = false WHERE id = ?";

    try (
            Connection connection = connectionService.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql)) {

        statement.setInt(1, id);

        int rowsAffected = statement.executeUpdate();

        return rowsAffected > 0;
    }
}

public List<Language> findActiveLanguages() throws SQLException {
    List<Language> languages = new ArrayList<>();

    String sql = "SELECT id, name, code, is_active, created_at " +
            "FROM languages WHERE is_active = true";

    try (Connection connection = connectionService.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql);
            ResultSet resultSet = statement.executeQuery()) {

        while (resultSet.next()) {
            Language language = new Language();

            language.setId(resultSet.getInt("id"));
            language.setName(resultSet.getString("name"));
            language.setCode(resultSet.getString("code"));
            language.setActive(resultSet.getBoolean("is_active"));

            Timestamp timestamp = resultSet.getTimestamp("created_at");

            if (timestamp != null) {
                language.setCreatedAt(timestamp.toLocalDateTime());
            }

            languages.add(language);
        }
    }

    return languages;
}
}
