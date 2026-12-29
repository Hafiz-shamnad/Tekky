import 'dart:convert';
import 'api_client.dart';

class IdeasApi {
  static Future<bool> createIdea(
    String title,
    String description,
    List<String> techStacks,
  ) async {
    final res = await ApiClient.send("POST", "/api/ideas", body: {
      "title": title,
      "description": description,
      "techStacks": techStacks,
    });
    return res.statusCode == 201;
  }

  static Future<List<dynamic>> getIdeas() async {
    final res = await ApiClient.send("GET", "/api/ideas");
    if (res.statusCode != 200) {
      throw Exception("Failed to load ideas (${res.statusCode})");
    }
    return jsonDecode(res.body);
  }

  /// Returns null on success, or the reason it failed.
  static Future<String?> sendInterest(String ideaId) async {
    final res = await ApiClient.send("POST", "/api/ideas/$ideaId/interest");
    if (res.statusCode == 201) return null;
    if (res.statusCode == 401) return "Please log in to show interest";
    return jsonDecode(res.body)["error"] ?? "Failed to send interest";
  }
}
