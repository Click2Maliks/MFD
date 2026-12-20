import 'package:flutter/material.dart';

/// Root widget of the ABC FinServe investor application.
class InvestorApp extends StatelessWidget {
  const InvestorApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'ABC FinServe',
      theme: ThemeData(useMaterial3: true),
      home: const Scaffold(
        body: Center(child: Text('ABC FinServe Investor App')),
      ),
    );
  }
}
