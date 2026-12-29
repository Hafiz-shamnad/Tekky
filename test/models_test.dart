import 'package:flutter_test/flutter_test.dart';
import 'package:tekky/data/models/post_model.dart';

void main() {
  final json = {
    'id': 'p1',
    'authorId': 'u1',
    'authorName': 'Asha',
    'authorUsername': 'asha',
    'content': 'Hello',
    'createdAt': '2026-01-01T10:00:00.000Z',
    'likesCount': 2,
    'isLiked': true,
    'commentsCount': 1,
  };

  test('reads a post from the server', () {
    final post = PostModel.fromJson(json);
    expect(post.authorName, 'Asha');
    expect(post.likesCount, 2);
    expect(post.isLiked, isTrue);
    expect(post.createdAt.isUtc, isTrue);
  });

  test('uses safe values when fields are missing', () {
    final post = PostModel.fromJson({'id': 1, 'createdAt': '2026-01-01T10:00:00.000Z'});
    expect(post.id, '1');
    expect(post.authorName, 'Unknown');
    expect(post.isLiked, isFalse);
  });

  test('copyWith changes only what it is given', () {
    final post = PostModel.fromJson(json).copyWith(isLiked: false, likesCount: 1);
    expect(post.isLiked, isFalse);
    expect(post.content, 'Hello');
  });
}
